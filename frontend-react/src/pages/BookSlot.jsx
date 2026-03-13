import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../components/LoadingSkeleton';

const BookSlot = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [date, setDate] = useState('');
    const [slots, setSlots] = useState([]);
    const [selectedTime, setSelectedTime] = useState(null);
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    // Get today's date without timezone issues
    const getTodayString = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    const [minDate, setMinDate] = useState(getTodayString());

    const doctorId = localStorage.getItem('selected_doctor');
    const patientId = user?.id || localStorage.getItem('user_id');

    useEffect(() => {
        if (!patientId || !doctorId) {
            toast.error('Please select a doctor first');
            navigate('/book-appointment');
            return;
        }
        checkMinDate();
    }, []);

    const checkMinDate = async () => {
        try {
            const res = await API.post('/getDoctorConsultationTime', { doctor_id: doctorId });
            if (res.data.success) {
                const endTime = res.data.consultation_end; // e.g. "16:30:00"
                const [h, m] = endTime.split(':').map(Number);
                const lastSlotStartMin = h * 60 + m - 20;

                const now = new Date();
                const currentMin = now.getHours() * 60 + now.getMinutes();

                if (currentMin >= lastSlotStartMin) {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    setMinDate(tomorrow.toISOString().split('T')[0]);
                }
            }
        } catch (err) {
            console.error('Error checking min date', err);
        }
    };

    const timeToMinutes = (t) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    };

    const minutesToTime = (mins) => {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const handleDateChange = async (e) => {
        const selectedDate = e.target.value;
        setDate(selectedDate);
        setSelectedTime(null);

        if (!selectedDate) return;

        setLoading(true);
        try {
            // Get doctor consultation times
            const ctRes = await API.post('/getDoctorConsultationTime', { doctor_id: doctorId });

            if (!ctRes.data.success) {
                toast.error(ctRes.data.message || 'Doctor consultation time not set');
                setSlots([]);
                return;
            }

            const startTime = ctRes.data.consultation_start.substring(0, 5);
            const endTime = ctRes.data.consultation_end.substring(0, 5);

            // Get booked slots
            const bsRes = await API.post('/getBookedSlots', {
                doctor_id: doctorId,
                appointment_date: selectedDate
            });

            const bookedSlots = bsRes.data.bookedSlots || [];

            // Generate slots
            const generatedSlots = [];
            const startMin = timeToMinutes(startTime);
            const endMin = timeToMinutes(endTime);

            const now = new Date();
            const todayStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
            const isToday = selectedDate === todayStr;
            const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();

            // Check if schedule crosses midnight (overnight schedule)
            const isOvernightSchedule = startMin >= endMin;

            if (isOvernightSchedule) {
                // Handle overnight schedule (e.g., 20:30 to 05:30)
                // Generate slots from start time to midnight (23:59)
                for (let t = startMin; t < 24 * 60; t += 20) {
                    const time = minutesToTime(t);
                    if (isToday && t <= currentTotalMinutes) {
                        continue;
                    }
                    const isBooked = bookedSlots.some(slot =>
                        slot === time ||
                        slot === time + ':00'
                    );
                    generatedSlots.push({ time, isBooked });
                }

                // Generate slots from midnight (00:00) to end time
                for (let t = 0; t < endMin; t += 20) {
                    const time = minutesToTime(t);
                    // For overnight schedules, early morning slots are never "today"
                    const isBooked = bookedSlots.some(slot =>
                        slot === time ||
                        slot === time + ':00'
                    );
                    generatedSlots.push({ time, isBooked });
                }
            } else {
                // Normal schedule (e.g., 09:00 to 17:00)
                for (let t = startMin; t < endMin; t += 20) {
                    const time = minutesToTime(t);

                    // If it's today, only show future slots
                    if (isToday && t <= currentTotalMinutes) {
                        continue;
                    }

                    // Check multiple formats for compatibility
                    const isBooked = bookedSlots.some(slot =>
                        slot === time ||
                        slot === time + ':00'
                    );
                    generatedSlots.push({ time, isBooked });
                }
            }

            setSlots(generatedSlots);
        } catch (err) {
            console.error('Failed to load slots', err);
        } finally {
            setLoading(false);
        }
    };

    const confirmBooking = async () => {
        if (!selectedTime) {
            toast.error('Please select a slot');
            return;
        }

        const loadingToast = toast.loading('Booking appointment...');
        try {
            const res = await API.post('/bookAppointment', {
                patient_id: patientId,
                doctor_id: doctorId,
                appointment_date: date,
                appointment_time: selectedTime,
                patient_note: note
            });

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Appointment booked successfully!');
                navigate('/patient-dashboard');
            } else {
                toast.error(res.data.message || 'Booking failed');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Booking failed. Please try again.');
        }
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-clock"></i> Select Appointment Slot</div>
                <div className="header-actions">
                    <Link to="/book-appointment"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>
            <div className="container" style={{ maxWidth: '800px' }}>
                <label><strong>Select Date</strong></label><br />
                <input
                    type="date"
                    value={date}
                    onChange={handleDateChange}
                    min={minDate}
                    style={{ padding: '12px', fontSize: '16px', marginTop: '8px', marginBottom: '20px' }}
                /><br />

                <h3>Available Time Slots (20 minutes)</h3>

                {loading ? (
                    <LoadingSkeleton type="card" count={1} />
                ) : (
                    <div className="slot-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                        gap: '12px',
                        marginTop: '20px'
                    }}>
                        {slots.map((slot, index) => (
                            <button
                                key={index}
                                className={`slot ${slot.isBooked ? 'booked' : 'available'} ${selectedTime === slot.time ? 'selected' : ''}`}
                                onClick={() => !slot.isBooked && setSelectedTime(slot.time)}
                                disabled={slot.isBooked}
                                style={{
                                    padding: '14px',
                                    borderRadius: '8px',
                                    border: slot.isBooked ? '2px solid #ef4444' : '2px solid transparent',
                                    fontWeight: 'bold',
                                    cursor: slot.isBooked ? 'not-allowed' : 'pointer',
                                    background: selectedTime === slot.time ? '#2563eb' : slot.isBooked ? '#fecaca' : '#dcfce7',
                                    color: selectedTime === slot.time ? 'white' : slot.isBooked ? '#dc2626' : '#166534',
                                    textDecoration: slot.isBooked ? 'line-through' : 'none',
                                    opacity: slot.isBooked ? 0.7 : 1
                                }}
                            >
                                {slot.isBooked ? `${slot.time} ❌` : slot.time}
                            </button>
                        ))}
                    </div>
                )}

                <br />
                <textarea
                    placeholder="Problem / note (optional)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb', minHeight: '80px' }}
                ></textarea>
                <br /><br />

                <button
                    className="btn btn-primary"
                    onClick={confirmBooking}
                    disabled={!selectedTime}
                    style={{ width: '100%', opacity: selectedTime ? 1 : 0.5 }}
                >
                    Confirm Appointment
                </button>
            </div>
        </>
    );
};

export default BookSlot;
