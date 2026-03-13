import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import Avatar from '../components/Avatar';

const PatientQueue = () => {
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQueue();
        // Refresh every 30 seconds
        const interval = setInterval(fetchQueue, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchQueue = async () => {
        try {
            const res = await API.get('/getPatientQueue');
            if (res.data.success) {
                setQueue(res.data.queue);
            }
        } catch (err) {
            console.error('Error fetching queue:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async (appointment) => {
        try {
            const res = await API.post('/checkInPatient', {
                appointment_id: appointment.appointment_id,
                patient_id: appointment.patient_id,
                doctor_id: appointment.doctor_id
            });

            if (res.data.success) {
                toast.success('Patient checked in successfully');
                fetchQueue();
            }
        } catch (err) {
            console.error(err);
            toast.error('Error checking in patient');
        }
    };

    const getStatusBadge = (queueStatus) => {
        if (!queueStatus) {
            return <StatusBadge status="Pending" />;
        }
        return <StatusBadge status={queueStatus} />;
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-users-line"></i> Patient Queue - Today's Appointments</div>
                <div className="header-actions">
                    <button onClick={fetchQueue} style={{ marginRight: '10px' }}>
                        <i className="fas fa-sync-alt"></i> Refresh
                    </button>
                    <Link to="/receptionist-dashboard"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container">
                {loading ? (
                    <LoadingSkeleton type="table" />
                ) : queue.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '60px',
                        background: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                        <i className="fas fa-calendar-day" style={{ fontSize: '64px', color: '#e5e7eb', marginBottom: '20px' }}></i>
                        <h3 style={{ color: '#6b7280', marginBottom: '10px' }}>No appointments for today</h3>
                        <p style={{ color: '#9ca3af' }}>The patient queue is empty</p>
                    </div>
                ) : (
                    <>
                        <div style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            padding: '20px 30px',
                            borderRadius: '16px',
                            marginBottom: '30px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '24px' }}>Today's Queue</h3>
                                <p style={{ margin: '5px 0 0', opacity: 0.9 }}>
                                    {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                            <div style={{ fontSize: '48px', fontWeight: 'bold' }}>
                                {queue.length}
                            </div>
                        </div>

                        <table className="appt-table">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Patient Name</th>
                                    <th>Doctor</th>
                                    <th>Status</th>
                                    <th>Check-in Time</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {queue.map((item) => (
                                    <tr key={item.appointment_id}>
                                        <td style={{ fontWeight: '600', color: '#667eea' }}>
                                            {item.appointment_time}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                                                <Avatar name={item.patient_name} profileImage={item.patient_image} size={36} />
                                                <div>
                                                    <div style={{ fontWeight: '600' }}>{item.patient_name}</div>
                                                    <div style={{ fontSize: '13px', color: '#6b7280' }}>ID: {item.patient_id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{item.doctor_name}</td>
                                        <td>{getStatusBadge(item.queue_status)}</td>
                                        <td>
                                            {item.check_in_time ? (
                                                <span style={{ color: '#059669', fontWeight: '500' }}>
                                                    <i className="fas fa-check-circle"></i> {new Date(item.check_in_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            ) : (
                                                <span style={{ color: '#9ca3af' }}>—</span>
                                            )}
                                        </td>
                                        <td>
                                            {!item.check_in_time && (
                                                <button
                                                    onClick={() => handleCheckIn(item)}
                                                    className="confirm"
                                                    style={{ margin: 0 }}
                                                >
                                                    <i className="fas fa-user-check"></i> Check In
                                                </button>
                                            )}
                                            {item.queue_status === 'Waiting' && (
                                                <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: '600' }}>
                                                    <i className="fas fa-clock"></i> Waiting
                                                </span>
                                            )}
                                            {item.queue_status === 'In Session' && (
                                                <span style={{ color: '#3b82f6', fontSize: '13px', fontWeight: '600' }}>
                                                    <i className="fas fa-stethoscope"></i> In Progress
                                                </span>
                                            )}
                                            {item.queue_status === 'Completed' && (
                                                <span style={{ color: '#059669', fontSize: '13px', fontWeight: '600' }}>
                                                    <i className="fas fa-check-double"></i> Done
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </>
    );
};

export default PatientQueue;
