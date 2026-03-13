import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const DoctorWeekView = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [weekData, setWeekData] = useState([]);
    const [selectedDate, setSelectedDate] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [weekOffset, setWeekOffset] = useState(0);

    const todayFixed = new Date();
    const currentMonth = todayFixed.getMonth();
    const currentYear = todayFixed.getFullYear();

    const doctorId = user?.id || localStorage.getItem('user_id');

    useEffect(() => {
        generateWeek();
    }, [weekOffset]);

    const hasNext = () => {
        const nextStart = new Date(todayFixed);
        nextStart.setDate(todayFixed.getDate() + (weekOffset + 1) * 7);
        const nextEnd = new Date(nextStart);
        nextEnd.setDate(nextStart.getDate() + 6);
        return (nextStart.getMonth() === currentMonth && nextStart.getFullYear() === currentYear) ||
            (nextEnd.getMonth() === currentMonth && nextEnd.getFullYear() === currentYear);
    };

    const hasPrev = () => {
        const prevStart = new Date(todayFixed);
        prevStart.setDate(todayFixed.getDate() + (weekOffset - 1) * 7);
        const prevEnd = new Date(prevStart);
        prevEnd.setDate(prevStart.getDate() + 6);
        return (prevStart.getMonth() === currentMonth && prevStart.getFullYear() === currentYear) ||
            (prevEnd.getMonth() === currentMonth && prevEnd.getFullYear() === currentYear);
    };

    const generateWeek = () => {
        const week = [];
        const baseDate = new Date(todayFixed);
        baseDate.setDate(todayFixed.getDate() + (weekOffset * 7));

        for (let i = 0; i < 7; i++) {
            const date = new Date(baseDate);
            date.setDate(baseDate.getDate() + i);

            // Month restriction: Only show dates in the current month
            if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                // Format date as YYYY-MM-DD without timezone conversion
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                const dateStr = `${year}-${month}-${day}`;

                week.push({
                    date: dateStr,
                    dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
                    dayNum: date.getDate(),
                    month: date.toLocaleDateString('en-US', { month: 'short' }),
                    isToday: date.toDateString() === todayFixed.toDateString(),
                    count: 0
                });
            }
        }

        setWeekData(week);
        if (week.length > 0) {
            fetchWeekCounts(week);
            // Auto-select first day if current selected date is not in the new week
            if (!week.some(d => d.date === selectedDate)) {
                setSelectedDate(week[0].date);
                fetchAppointments(week[0].date);
            }
        } else {
            setLoading(false);
            setAppointments([]);
        }
    };

    const fetchWeekCounts = async (week) => {
        try {
            const updatedWeek = await Promise.all(
                week.map(async (day) => {
                    const res = await API.post('/getDoctorTodayAppointments', {
                        doctor_id: doctorId,
                        date: day.date
                    });
                    return {
                        ...day,
                        count: res.data.success ? res.data.appointments.length : 0
                    };
                })
            );
            setWeekData(updatedWeek);
        } catch (err) {
            console.error('Failed to fetch week counts', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAppointments = async (date) => {
        try {
            const res = await API.post('/getDoctorTodayAppointments', {
                doctor_id: doctorId,
                date: date
            });
            if (res.data.success) {
                setAppointments(res.data.appointments);
            } else {
                setAppointments([]);
            }
        } catch (err) {
            console.error('Failed to fetch appointments', err);
        }
    };

    const handleDayClick = (date) => {
        setSelectedDate(date);
        fetchAppointments(date);
    };

    const canStartSession = (appointmentTime, appointmentDate) => {
        // Allow viewing at any time - no date or time restriction for viewing
        return { allowed: true, message: '' };
    };

    const openSession = (appointmentId, patientId, appointmentTime, appointmentDate) => {
        const validation = canStartSession(appointmentTime, appointmentDate);

        if (!validation.allowed) {
            alert(validation.message);
            return;
        }

        localStorage.setItem('active_appointment', appointmentId);
        localStorage.setItem('active_patient', patientId);
        navigate('/patient-session');
    };

    const formatDate = (dateStr) => {
        // Parse date manually to avoid timezone issues
        // dateStr format: "YYYY-MM-DD"
        const [year, month, day] = dateStr.split('-').map(Number);

        // Create date object with local timezone (not UTC)
        const date = new Date(year, month - 1, day);

        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-calendar-week"></i> Weekly Appointments</div>
                <div className="header-actions">
                    <Link to="/doctor-dashboard"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container">
                {/* Week Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    gap: '12px',
                    marginBottom: '15px'
                }}>
                    {weekData.map((day) => (
                        <div
                            key={day.date}
                            onClick={() => handleDayClick(day.date)}
                            style={{
                                background: selectedDate === day.date ? '#2563eb' : day.isToday ? '#dbeafe' : 'white',
                                color: selectedDate === day.date ? 'white' : '#1f2937',
                                padding: '20px 15px',
                                borderRadius: '12px',
                                textAlign: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                border: day.isToday && selectedDate !== day.date ? '2px solid #2563eb' : '2px solid transparent',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{ fontSize: '12px', fontWeight: '500', opacity: 0.8, marginBottom: '4px' }}>
                                {day.dayName}
                            </div>
                            <div style={{ fontSize: '28px', fontWeight: '700', marginBottom: '4px' }}>
                                {day.dayNum}
                            </div>
                            <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '8px' }}>
                                {day.month}
                            </div>
                            <div style={{
                                background: selectedDate === day.date ? 'rgba(255,255,255,0.2)' : day.count > 0 ? '#dcfce7' : '#f3f4f6',
                                color: selectedDate === day.date ? 'white' : day.count > 0 ? '#166534' : '#6b7280',
                                padding: '4px 8px',
                                borderRadius: '20px',
                                fontSize: '12px',
                                fontWeight: '600'
                            }}>
                                {loading ? '...' : `${day.count} appt${day.count !== 1 ? 's' : ''}`}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Navigation Buttons */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '20px',
                    marginBottom: '30px'
                }}>
                    <button
                        onClick={() => setWeekOffset(prev => prev - 1)}
                        disabled={!hasPrev()}
                        style={{
                            padding: '10px 25px',
                            background: !hasPrev() ? '#f3f4f6' : 'white',
                            border: '1px solid #2563eb',
                            color: !hasPrev() ? '#9ca3af' : '#2563eb',
                            borderRadius: '8px',
                            cursor: !hasPrev() ? 'not-allowed' : 'pointer',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            opacity: !hasPrev() ? 0.6 : 1
                        }}
                    >
                        <i className="fas fa-chevron-left"></i> Last Week
                    </button>
                    <button
                        onClick={() => setWeekOffset(prev => prev + 1)}
                        disabled={!hasNext()}
                        style={{
                            padding: '10px 25px',
                            background: !hasNext() ? '#f3f4f6' : 'white',
                            border: '1px solid #2563eb',
                            color: !hasNext() ? '#9ca3af' : '#2563eb',
                            borderRadius: '8px',
                            cursor: !hasNext() ? 'not-allowed' : 'pointer',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            opacity: !hasNext() ? 0.6 : 1
                        }}
                    >
                        Next Week <i className="fas fa-chevron-right"></i>
                    </button>
                </div>

                {/* Selected Day Appointments */}
                {selectedDate && (
                    <div style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fas fa-calendar-day" style={{ color: '#2563eb' }}></i>
                            {formatDate(selectedDate)}
                        </h3>

                        {appointments.length === 0 ? (
                            <p style={{ color: '#6b7280', textAlign: 'center', padding: '40px' }}>
                                <i className="fas fa-calendar-xmark" style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }}></i>
                                No appointments for this day
                            </p>
                        ) : (
                            <table className="appt-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Patient</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map((a) => (
                                        <tr key={a.appointment_id}>
                                            <td style={{ fontWeight: '600', fontSize: '16px' }}>
                                                <i className="fas fa-clock" style={{ marginRight: '8px', color: '#2563eb' }}></i>
                                                {a.appointment_time}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        borderRadius: '50%',
                                                        background: '#dbeafe',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#2563eb',
                                                        fontWeight: '600'
                                                    }}>
                                                        {a.patient_name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    {a.patient_name}
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    className="confirm"
                                                    onClick={() => openSession(a.appointment_id, a.patient_id, a.appointment_time, a.appointment_date)}
                                                    style={{
                                                        padding: '10px 20px',
                                                        background: '#2563eb',
                                                        color: 'white'
                                                    }}
                                                >
                                                    <i className="fas fa-stethoscope"></i> Start Session
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}
            </div>
        </>
    );
};

export default DoctorWeekView;
