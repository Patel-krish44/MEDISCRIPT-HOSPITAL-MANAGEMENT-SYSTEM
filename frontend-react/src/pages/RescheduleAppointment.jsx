import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../components/LoadingSkeleton';

const RescheduleAppointment = () => {
    const navigate = useNavigate();
    const { user } = useAuth(); // Get user from context

    const [proposal, setProposal] = useState(null);
    const [date, setDate] = useState('');
    const [slots, setSlots] = useState([]);
    const [selectedTime, setSelectedTime] = useState(null);
    const [loading, setLoading] = useState(false);
    const [minDate, setMinDate] = useState(new Date().toISOString().split('T')[0]);
    const [scheduleError, setScheduleError] = useState(null);

    const appointmentId = localStorage.getItem('reschedule_appointment_id');
    const doctorId = localStorage.getItem('reschedule_doctor_id');

    // Negotiation Logic Helpers
    const isPending = proposal?.status?.includes('Reschedule_Pending');
    const initiator = proposal?.reschedule_initiator;
    const isMyTurn = isPending && initiator !== user?.role;

    useEffect(() => {
        if (!appointmentId || !doctorId) {
            // Don't redirect immediately - let the component render the error message
            return;
        }
        fetchAppointmentDetails();
        checkMinDate();
    }, [user, appointmentId]);

    // If no appointment selected, show error message instead of redirecting
    if (!appointmentId || !doctorId) {
        return (
            <>
                <div className="header">
                    <div><i className="fas fa-clock-rotate-left"></i> Reschedule Appointment</div>
                    <div className="header-actions">
                        <button onClick={navigateBack} style={{ background: 'none', border: 'none', color: 'white', fontSize: '16px', cursor: 'pointer' }}>
                            <i className="fas fa-arrow-left"></i> Back
                        </button>
                    </div>
                </div>
                <div className="container" style={{ maxWidth: '600px', textAlign: 'center', paddingTop: '60px' }}>
                    <div style={{
                        padding: '40px',
                        background: '#fff7ed',
                        borderRadius: '12px',
                        border: '2px solid #fb923c'
                    }}>
                        <i className="fas fa-exclamation-triangle" style={{ fontSize: '48px', color: '#f97316', marginBottom: '20px' }}></i>
                        <h2 style={{ color: '#c2410c', marginBottom: '16px' }}>No Appointment Selected</h2>
                        <p style={{ color: '#666', marginBottom: '24px', lineHeight: '1.6' }}>
                            Please select an appointment to reschedule from the {user?.role === 'Receptionist' ? 'Manage Appointments' : 'My Appointments'} page.
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={navigateBack}
                            style={{ width: 'auto', padding: '12px 32px' }}
                        >
                            <i className="fas fa-arrow-left"></i> Go Back
                        </button>
                    </div>
                </div>
            </>
        );
    }

    const checkMinDate = async () => {
        try {
            const res = await API.post('/getDoctorConsultationTime', { doctor_id: doctorId });
            if (res.data.success) {
                const endTime = res.data.consultation_end;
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

    // Use effect to handle date changes
    useEffect(() => {
        if (date) {
            fetchSlotsForDate(date);
        }
    }, [date]);

    // Smart Suggestion Logic for Receptionist Initiation
    useEffect(() => {
        if (proposal && !isPending && user?.role === 'Receptionist' && !date && minDate) {
            if (proposal.appointment_date) {
                const dateStr = new Date(proposal.appointment_date).toISOString().split('T')[0];

                // If original date is less than minDate (past or today-after-hours), use minDate
                if (dateStr < minDate) {
                    setDate(minDate);
                } else {
                    setDate(dateStr);
                }
            }
        }
    }, [proposal, isPending, user, date, minDate]);

    const fetchAppointmentDetails = async () => {
        try {
            const res = await API.post('/getAppointmentDetails', { appointment_id: appointmentId });
            if (res.data.success) {
                setProposal(res.data.appointment);
            }
        } catch (err) {
            console.error('Failed to load appointment details');
        }
    };

    // Helper function to format dates without timezone issues
    const formatDateSafe = (dateStr) => {
        if (!dateStr) return '';
        const [year, month, day] = dateStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString();
    };

    const fetchSlotsForDate = async (selectedDate) => {
        setLoading(true);
        setScheduleError(null); // Clear any previous errors
        try {
            console.log('Fetching slots for doctor:', doctorId, 'on date:', selectedDate);

            const ctRes = await API.post('/getDoctorConsultationTime', { doctor_id: doctorId });
            console.log('Consultation time response:', ctRes.data);

            if (!ctRes.data.success) {
                console.error('Failed to get consultation time');
                setSlots([]);
                setScheduleError({
                    type: 'schedule_not_set',
                    message: 'Doctor consultation hours not configured'
                });
                setLoading(false);
                return;
            }

            const startTime = ctRes.data.consultation_start.substring(0, 5);
            const endTime = ctRes.data.consultation_end.substring(0, 5);
            console.log('Doctor schedule:', startTime, 'to', endTime);

            const bsRes = await API.post('/getBookedSlots', {
                doctor_id: doctorId,
                appointment_date: selectedDate
            });
            const bookedSlots = bsRes.data.bookedSlots || [];
            console.log('Booked slots:', bookedSlots);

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
                    console.log(`Slot ${time}: ${isBooked ? 'BOOKED' : 'Available'}`);
                    generatedSlots.push({ time, isBooked });
                }

                // Generate slots from midnight (00:00) to end time
                for (let t = 0; t < endMin; t += 20) {
                    const time = minutesToTime(t);
                    const isBooked = bookedSlots.some(slot =>
                        slot === time ||
                        slot === time + ':00'
                    );
                    console.log(`Slot ${time}: ${isBooked ? 'BOOKED' : 'Available'}`);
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

                    // Check multiple formats for compatibility (same as BookSlot.jsx)
                    const isBooked = bookedSlots.some(slot =>
                        slot === time ||
                        slot === time + ':00'
                    );
                    console.log(`Slot ${time}: ${isBooked ? 'BOOKED' : 'Available'}`);
                    generatedSlots.push({ time, isBooked });
                }
            }

            console.log('Generated slots:', generatedSlots.length);
            console.log('Booked slot details:', generatedSlots.filter(s => s.isBooked));
            setSlots(generatedSlots);
        } catch (err) {
            console.error('Error fetching slots:', err);
            setSlots([]);
            setScheduleError({
                type: 'api_error',
                message: 'Failed to load available slots'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (e) => {
        setDate(e.target.value);
        setSelectedTime(null);
    };

    const confirmReschedule = async () => {
        if (!selectedTime) {
            toast.error('Please select a slot');
            return;
        }

        const loadingToast = toast.loading('Sending proposal...');
        try {
            const res = await API.post('/proposeReschedule', {
                appointment_id: appointmentId,
                date: date,
                time: selectedTime,
                role: user?.role
            });

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Proposal sent! Waiting for confirmation.');
                removeLocalStorageItems();
                navigateBack();
            } else {
                toast.error(res.data.message || 'Proposal failed');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Proposal failed. Please try again.');
        }
    };

    const acceptProposal = async () => {
        const loadingToast = toast.loading('Accepting proposal...');
        try {
            const res = await API.post('/acceptReschedule', {
                appointment_id: appointmentId,
                role: user?.role
            });

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Proposal accepted!');
                removeLocalStorageItems();
                navigateBack();
            } else {
                toast.error(res.data.message || 'Accept failed');
            }
        } catch (err) {
            console.error(err);
            toast.dismiss(loadingToast);
            toast.error('Error accepting proposal');
        }
    };

    const removeLocalStorageItems = () => {
        localStorage.removeItem('reschedule_appointment_id');
        localStorage.removeItem('reschedule_doctor_id');
    };

    const navigateBack = () => {
        navigate(user?.role === 'Receptionist' ? '/manage-appointments' : '/reschedule-requests');
    };

    // Helpers
    const timeToMinutes = (time) => {
        const [h, m] = time.split(':');
        return parseInt(h) * 60 + parseInt(m);
    };

    const minutesToTime = (minutes) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    };

    const getTimeDiff = (t1, t2) => {
        if (!t1 || !t2) return 9999;
        const parseTime = (t) => {
            let [hours, minutes] = t.split(':');
            return parseInt(hours, 10) * 60 + parseInt(minutes, 10);
        };
        return Math.abs(parseTime(t1) - parseTime(t2));
    };

    const getNearestSlotsToOriginal = () => {
        if (!proposal || !proposal.appointment_time || slots.length === 0) return [];
        const available = slots.filter(s => !s.isBooked);
        const sorted = [...available].sort((a, b) => getTimeDiff(a.time, proposal.appointment_time) - getTimeDiff(b.time, proposal.appointment_time));
        return sorted.slice(0, 6); // Top 6
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-clock-rotate-left"></i> Reschedule Appointment</div>
                <div className="header-actions">
                    <button onClick={navigateBack} style={{ background: 'none', border: 'none', color: 'white', fontSize: '16px', cursor: 'pointer' }}>
                        <i className="fas fa-arrow-left"></i> Back
                    </button>
                </div>
            </div>
            <div className="container" style={{ maxWidth: '800px' }}>

                {/* Proposal Status Banner (For Negotiation) */}
                {isPending && (
                    <div style={{
                        padding: '16px',
                        marginBottom: '20px',
                        background: isMyTurn ? '#fff7ed' : '#f0f9ff',
                        borderLeft: isMyTurn ? '4px solid #f97316' : '4px solid #0ea5e9',
                        borderRadius: '4px'
                    }}>
                        {isMyTurn ? (
                            <div>
                                <h3 style={{ color: '#c2410c', margin: '0 0 8px 0' }}>Action Required</h3>
                                <p>
                                    <strong>{initiator}</strong> has proposed a new time: <br />
                                    <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
                                        {formatDateSafe(proposal?.proposed_date)} at {proposal?.proposed_time}
                                    </span>
                                </p>
                                <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
                                    <button onClick={acceptProposal} className="btn" style={{ background: '#16a34a', color: 'white' }}>
                                        <i className="fas fa-check"></i> {user?.role === 'Patient' ? 'Confirm Appointment' : 'Accept Proposal'}
                                    </button>
                                    {user?.role === 'Receptionist' && <span style={{ alignSelf: 'center', color: '#666' }}>OR Propose Different Time below</span>}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <h3 style={{ color: '#0369a1', margin: '0 0 8px 0' }}>Waiting for Response</h3>
                                <p>
                                    You have proposed: <br />
                                    <strong>{formatDateSafe(proposal?.proposed_date)} at {proposal?.proposed_time}</strong>.
                                    <br />Waiting for {initiator === 'Receptionist' ? 'Patient' : 'Receptionist'} to respond.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Receptionist Initiation: Smart Suggestion */}
                {!isPending && user?.role === 'Receptionist' && proposal && (
                    <div style={{ marginBottom: '24px', padding: '16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px' }}>
                        <h4 style={{ margin: '0 0 10px', color: '#166534' }}>
                            <i className="fas fa-magic"></i> Negotiate with Patient
                        </h4>
                        <p style={{ fontSize: '14px', marginBottom: '10px' }}>
                            Current Appointment: <strong>{formatDateSafe(proposal.appointment_date)} at {proposal.appointment_time}</strong>
                        </p>

                        <p style={{ fontSize: '13px', color: '#666', marginBottom: '8px' }}>Start negotiation by selecting a slot nearest to the original time:</p>
                        <div className="slots-grid">
                            {getNearestSlotsToOriginal().length > 0 ? getNearestSlotsToOriginal().map(slot => (
                                <div
                                    key={slot.time}
                                    className={`slot ${selectedTime === slot.time ? 'selected' : ''}`}
                                    onClick={() => setSelectedTime(slot.time)}
                                    style={{
                                        display: 'inline-block',
                                        margin: '4px',
                                        padding: '8px 12px',
                                        borderRadius: '6px',
                                        cursor: 'pointer',
                                        border: selectedTime === slot.time ? '2px solid #2563eb' : '1px solid #16a34a',
                                        background: selectedTime === slot.time ? '#2563eb' : '#dcfce7',
                                        color: selectedTime === slot.time ? 'white' : '#166534'
                                    }}
                                >
                                    {slot.time}
                                </div>
                            )) : <span>No slots available near original time.</span>}
                        </div>
                        {selectedTime && (
                            <div style={{ marginTop: '10px' }}>
                                <button className="btn btn-primary" onClick={confirmReschedule} style={{ width: 'auto' }}>
                                    Send "{selectedTime}" Proposal to Patient
                                </button>
                            </div>
                        )}
                    </div>
                )}


                <label><strong>{isPending ? 'Propose Different Date' : 'Or Select Manually'}</strong></label><br />
                <input
                    type="date"
                    value={date}
                    onChange={handleDateChange}
                    min={minDate}
                    style={{ padding: '12px', fontSize: '16px', marginTop: '8px', marginBottom: '20px' }}
                /><br />

                {date && <h3>All Available Slots</h3>}

                {loading && <LoadingSkeleton type="card" count={1} />}

                {!loading && date && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                        gap: '12px',
                        marginTop: '20px'
                    }}>
                        {slots.map((slot, index) => (
                            <button
                                key={index}
                                onClick={() => !slot.isBooked && setSelectedTime(slot.time)}
                                disabled={slot.isBooked}
                                style={{
                                    padding: '14px',
                                    borderRadius: '8px',
                                    border: slot.isBooked ? '2px solid #ef4444' : selectedTime === slot.time ? '2px solid #2563eb' : '2px solid transparent',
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


                {/* Error Message Display */}
                {scheduleError && date && !loading && (
                    <div style={{
                        padding: '24px',
                        marginTop: '20px',
                        background: scheduleError.type === 'schedule_not_set' ? '#fef3c7' : '#fee2e2',
                        border: `2px solid ${scheduleError.type === 'schedule_not_set' ? '#f59e0b' : '#ef4444'}`,
                        borderRadius: '12px',
                        textAlign: 'center'
                    }}>
                        <i
                            className={scheduleError.type === 'schedule_not_set' ? 'fas fa-calendar-times' : 'fas fa-exclamation-circle'}
                            style={{
                                fontSize: '48px',
                                color: scheduleError.type === 'schedule_not_set' ? '#d97706' : '#dc2626',
                                marginBottom: '16px'
                            }}
                        ></i>
                        <h3 style={{
                            color: scheduleError.type === 'schedule_not_set' ? '#92400e' : '#991b1b',
                            marginBottom: '12px',
                            fontSize: '20px'
                        }}>
                            {scheduleError.type === 'schedule_not_set' ? 'Doctor Schedule Not Set' : 'Unable to Load Slots'}
                        </h3>
                        <p style={{
                            color: '#666',
                            marginBottom: '16px',
                            lineHeight: '1.6',
                            fontSize: '15px'
                        }}>
                            {scheduleError.type === 'schedule_not_set'
                                ? 'The doctor has not configured their consultation hours yet. Please contact the receptionist to help reschedule your appointment or choose a different doctor.'
                                : 'There was an error loading available time slots. Please try again or contact the receptionist for assistance.'
                            }
                        </p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => {
                                    removeLocalStorageItems();
                                    navigateBack();
                                }}
                                className="btn"
                                style={{
                                    background: '#6b7280',
                                    color: 'white',
                                    padding: '10px 20px',
                                    fontSize: '14px'
                                }}
                            >
                                <i className="fas fa-arrow-left" style={{ marginRight: '8px' }}></i>
                                Go Back
                            </button>
                            {scheduleError.type === 'schedule_not_set' && (
                                <button
                                    onClick={() => {
                                        removeLocalStorageItems();
                                        navigate('/book-appointment');
                                    }}
                                    className="btn btn-primary"
                                    style={{
                                        padding: '10px 20px',
                                        fontSize: '14px'
                                    }}
                                >
                                    <i className="fas fa-user-md" style={{ marginRight: '8px' }}></i>
                                    Choose Another Doctor
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Show generic message only if no specific error and no slots */}
                {!scheduleError && slots.length === 0 && date && !loading && <p style={{ color: '#666' }}>No slots available for the selected date.</p>}

                <br /><br />

                {/* Main Send Button (for manual selection) */}
                <button
                    className="btn btn-primary"
                    onClick={confirmReschedule}
                    disabled={!selectedTime}
                    style={{ width: '100%', opacity: selectedTime ? 1 : 0.5 }}
                >
                    <i className="fas fa-paper-plane"></i> {
                        user?.role === 'Patient' ? 'Reschedule & Book' :
                            isPending ? 'Send Counter Proposal' : 'Propose Time'
                    }
                </button>
            </div>
        </>
    );
};

export default RescheduleAppointment;
