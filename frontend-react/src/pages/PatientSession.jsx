import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';

const PatientSession = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const appointmentId = localStorage.getItem('active_appointment');
    const patientId = localStorage.getItem('active_patient');
    const doctorId = user?.id || localStorage.getItem('user_id');

    const [history, setHistory] = useState({ prescriptions: [], reports: [] });
    const [patient, setPatient] = useState(null);
    const [patientDetails, setPatientDetails] = useState(null);
    const [prescription, setPrescription] = useState('');
    const [diagnosis, setDiagnosis] = useState('');
    const [notes, setNotes] = useState('');
    const [requiredTests, setRequiredTests] = useState('');
    const [loading, setLoading] = useState(true);
    const [appointment, setAppointment] = useState(null);
    const [canEdit, setCanEdit] = useState(false);
    const [canView, setCanView] = useState(false);
    const [editMessage, setEditMessage] = useState('');
    const [medicines, setMedicines] = useState([
        { name: '', morning: '', afternoon: '', night: '', duration: '' }
    ]);
    const [medicineList, setMedicineList] = useState([]);   // catalogue from DB
    const [suggestions, setSuggestions] = useState({});     // { rowIndex: [matches] }
    const [dropdownPos, setDropdownPos] = useState({});     // { rowIndex: {top, left, width} }
    const suggestionRefs = useRef([]);                       // refs for click-outside detection

    useEffect(() => {
        if (!appointmentId || !patientId) {
            toast.error('No active session');
            navigate('/doctor-week-view');
            return;
        }
        loadPatientInfo();
        loadHistory();
        loadAppointmentDetails();
        fetchMedicineList();
    }, []);

    // Fetch medicine catalogue for autocomplete
    const fetchMedicineList = async () => {
        try {
            const res = await API.get('/getMedicines');
            if (res.data.success) {
                setMedicineList(res.data.medicines || []);
            }
        } catch (err) {
            // Non-critical — autocomplete won't work but everything else still does
            console.error('Could not load medicine list', err);
        }
    };

    // Close suggestions dropdown if user clicks outside
    useEffect(() => {
        const handleOutsideClick = (e) => {
            const clickedInsideAny = suggestionRefs.current.some(
                (ref) => ref && ref.contains(e.target)
            );
            if (!clickedInsideAny) {
                setSuggestions({});
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const loadAppointmentDetails = async () => {
        try {
            const res = await API.post('/getAppointmentDetails', { appointment_id: appointmentId });
            if (res.data.success) {
                const appt = res.data.appointment;
                setAppointment(appt);

                const now = new Date();
                const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

                const apptDate = new Date(appt.appointment_date);
                const apptDateStr = `${apptDate.getFullYear()}-${String(apptDate.getMonth() + 1).padStart(2, '0')}-${String(apptDate.getDate()).padStart(2, '0')}`;
                const dateMatch = todayStr === apptDateStr;

                if (!appt.appointment_date || !appt.appointment_time) {
                    setCanEdit(false);
                    setCanView(true); // Can still view even with invalid details
                    setEditMessage('⚠️ Invalid appointment details - View only');
                    return;
                }

                // Always allow viewing
                setCanView(true);

                // Time check for editing - only on appointment day
                const [hours, minutes] = appt.appointment_time.split(':').map(Number);
                const apptStartTime = new Date(now);
                apptStartTime.setHours(hours, minutes, 0, 0);

                const startWindow = new Date(apptStartTime);
                startWindow.setMinutes(startWindow.getMinutes() - 20); // 20 mins early buffer

                const endWindow = new Date(apptStartTime);
                endWindow.setMinutes(endWindow.getMinutes() + 90); // 90 mins late buffer

                const timeMatch = now >= startWindow && now <= endWindow;

                if (dateMatch && timeMatch) {
                    setCanEdit(true);
                    setEditMessage('');
                } else if (dateMatch) {
                    setCanEdit(false);
                    if (now < startWindow) {
                        const availableTime = startWindow.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                        setEditMessage(`📋 View-Only Mode: Editing available from ${availableTime}`);
                    } else {
                        setEditMessage('📋 View-Only Mode: Editing time window has expired');
                    }
                } else {
                    setCanEdit(false);
                    const apptDateFormatted = apptDate.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    });
                    setEditMessage(`📋 View-Only Mode: Editing only available on appointment day (${apptDateFormatted})`);
                }
            }
        } catch (err) {
            console.error('Failed to load appointment details', err);
        }
    };

    const loadPatientInfo = async () => {
        try {
            // Get basic user info
            const basicRes = await API.post('/getUserBasic', { user_id: patientId });
            if (basicRes.data.success) {
                setPatient(basicRes.data.user);
            }

            // Get patient medical details
            const detailsRes = await API.post('/getPatientDetails', { user_id: patientId });
            if (detailsRes.data.details) {
                setPatientDetails(detailsRes.data.details);
            }
        } catch (err) {
            console.error('Failed to load patient info', err);
        } finally {
            setLoading(false);
        }
    };

    const loadHistory = async () => {
        try {
            const res = await API.post('/getPatientHistory', { patient_id: patientId });
            if (res.data.success) {
                setHistory({
                    prescriptions: res.data.prescriptions || [],
                    reports: res.data.reports || []
                });
            }
        } catch (err) {
            console.error("Failed to load history", err);
        }
    };

    const addMedicineRow = () => {
        setMedicines([...medicines, { name: '', morning: '', afternoon: '', night: '', duration: '' }]);
    };

    const removeMedicineRow = (index) => {
        const updated = medicines.filter((_, i) => i !== index);
        setMedicines(updated);
    };

    // Core handler for all medicine row fields (morning, afternoon, night, duration)
    const handleMedicineChange = (index, field, value) => {
        const updated = [...medicines];
        updated[index][field] = value;
        setMedicines(updated);
    };

    // Handle typing in medicine name field — also drives autocomplete
    const handleMedicineNameChange = (index, value, inputEl) => {
        handleMedicineChange(index, 'name', value);
        if (value.trim().length === 0) {
            setSuggestions(prev => ({ ...prev, [index]: [] }));
            return;
        }
        const lower = value.toLowerCase();
        const matches = medicineList.filter(m => m.name.toLowerCase().startsWith(lower));
        setSuggestions(prev => ({ ...prev, [index]: matches }));
        // Calculate fixed position from input element rect
        if (inputEl && matches.length > 0) {
            const rect = inputEl.getBoundingClientRect();
            setDropdownPos(prev => ({
                ...prev,
                [index]: { top: rect.bottom + window.scrollY, left: rect.left + window.scrollX, width: rect.width }
            }));
        }
    };

    const selectSuggestion = (index, medicine) => {
        handleMedicineChange(index, 'name', medicine.name);
        setSuggestions(prev => ({ ...prev, [index]: [] }));
    };

    const completeSession = async () => {
        if (!diagnosis.trim()) {
            toast.error('Please enter diagnosis');
            return;
        }

        // Generate summary for legacy 'prescription' field
        const summary = medicines
            .filter(m => m.name)
            .map(m => {
                let times = [];
                if (m.morning) times.push(`Morning (${m.morning})`);
                if (m.afternoon) times.push(`Afternoon (${m.afternoon})`);
                if (m.night) times.push(`Night (${m.night})`);
                return `${m.name} - ${times.join(', ')} - ${m.duration} Days`;
            })
            .join('\n');

        const loadingToast = toast.loading('Saving prescription...');
        try {
            const res = await API.post('/savePrescription', {
                appointment_id: appointmentId,
                patient_id: patientId,
                doctor_id: doctorId,
                diagnosis,
                prescription: summary || prescription, // Prefer structured summary
                notes,
                required_tests: requiredTests,
                structured_prescription: JSON.stringify(medicines.filter(m => m.name))
            });

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Session completed! Prescription saved.');
                localStorage.removeItem('active_appointment');
                localStorage.removeItem('active_patient');
                navigate('/doctor-week-view');
            } else {
                toast.error(res.data.message || 'Failed to save prescription');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.success('Session marked as complete');
            localStorage.removeItem('active_appointment');
            localStorage.removeItem('active_patient');
            navigate('/doctor-week-view');
        }
    };

    const cardStyle = {
        background: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        marginBottom: '20px'
    };

    const inputStyle = {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        fontSize: '14px',
        marginTop: '8px'
    };

    const safeFormatDate = (isoStr) => {
        try {
            if (!isoStr) return 'N/A';
            return new Date(isoStr).toLocaleDateString();
        } catch (e) {
            return 'Invalid Date';
        }
    };



    return (
        <>
            <div className="header" style={{ background: '#16a34a' }}>
                <div><i className="fas fa-stethoscope"></i> Patient Session</div>
                <div className="header-actions">
                    <Link to="/doctor-week-view"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container" style={{ maxWidth: '1200px', display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '30px' }}>

                {/* LEFT COLUMN: Patient Info & History */}
                <div>
                    {/* Patient Info Card */}
                    <div style={cardStyle}>
                        <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '50%',
                                background: '#dbeafe',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#2563eb',
                                fontSize: '24px',
                                fontWeight: '700'
                            }}>
                                {patient?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div style={{ fontSize: '20px' }}>{patient?.name}</div>
                                <div style={{ fontSize: '14px', color: '#6b7280' }}>{patient?.email}</div>
                            </div>
                        </h3>

                        {patientDetails && (
                            <div style={{
                                display: 'grid',
                                gap: '12px',
                                padding: '16px',
                                background: '#f8fafc',
                                borderRadius: '8px',
                                fontSize: '14px'
                            }}>
                                <div><strong style={{ minWidth: '100px', display: 'inline-block' }}>Blood Group:</strong>
                                    <span style={{ background: '#fee2e2', color: '#991b1b', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                                        {patientDetails.blood_group || 'N/A'}
                                    </span>
                                </div>
                                <div><strong>Allergies:</strong> {patientDetails.allergies || 'None'}</div>
                                <div><strong>Medical Cond:</strong> {patientDetails.medical_conditions || 'None'}</div>
                                <div><strong>Emergency:</strong> {patientDetails.emergency_contact || 'N/A'}</div>
                                {patientDetails.insurance_company && (
                                    <div><strong>Insurance:</strong> {patientDetails.insurance_company}</div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Patient History */}
                    <div style={cardStyle}>
                        <h3 style={{ marginBottom: '15px' }}>Past History</h3>

                        <h4 style={{ color: '#4b5563', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>Reports</h4>
                        {(!history?.reports || history.reports.length === 0) ? (
                            <p style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '15px' }}>No reports</p>
                        ) : (
                            <ul style={{ paddingLeft: '20px', marginBottom: '20px', fontSize: '14px' }}>
                                {history.reports.map(r => (
                                    <li key={r.id || Math.random()} style={{ marginBottom: '8px' }}>
                                        <a href={`http://localhost:5000/uploads/${r.report_file}`} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>
                                            {r.report_name || 'Unnamed Report'} <span style={{ color: '#6b7280', fontSize: '12px' }}>({safeFormatDate(r.uploaded_at)})</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <h4 style={{ color: '#4b5563', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>Prescriptions</h4>
                        {(!history?.prescriptions || history.prescriptions.length === 0) ? (
                            <p style={{ fontSize: '13px', color: '#9ca3af' }}>No past prescriptions</p>
                        ) : (
                            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                {history.prescriptions.map(p => (
                                    <div key={p.id || Math.random()} style={{ marginBottom: '15px', padding: '12px', background: '#f9fafb', borderRadius: '8px', fontSize: '13px' }}>
                                        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
                                            {safeFormatDate(p.created_at)} - Dr. {p.doctor_name || 'Unknown'}
                                        </div>
                                        <div style={{ fontWeight: '600', color: '#4b5563' }}>Dx: {p.diagnosis}</div>
                                        <div style={{ color: '#6b7280', marginTop: '4px', whiteSpace: 'pre-wrap' }}>{p.prescription}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Current Session Form */}
                <div style={cardStyle}>
                    <h3 style={{ marginBottom: '20px' }}>
                        <i className="fas fa-notes-medical" style={{ marginRight: '10px', color: '#16a34a' }}></i>
                        Current Consultation
                    </h3>

                    {/* View-Only Mode Banner */}
                    {canView && !canEdit && editMessage && (
                        <div style={{
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                            border: '2px solid #f59e0b',
                            borderRadius: '10px',
                            padding: '16px',
                            marginBottom: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            boxShadow: '0 2px 8px rgba(245, 158, 11, 0.2)'
                        }}>
                            <i className="fas fa-eye" style={{ fontSize: '24px', color: '#d97706' }}></i>
                            <div>
                                <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '15px' }}>
                                    {editMessage}
                                </div>
                                <div style={{ fontSize: '13px', color: '#78350f', marginTop: '4px' }}>
                                    You can view patient information but cannot add or modify data.
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ marginBottom: '16px' }}>
                        <label><strong>Diagnosis *</strong></label>
                        <input
                            value={diagnosis}
                            onChange={(e) => setDiagnosis(e.target.value)}
                            placeholder="Primary Diagnosis..."
                            style={inputStyle}
                            required
                            disabled={!canEdit}
                        />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label><strong>Required Tests</strong> (Optional)</label>
                        <input
                            value={requiredTests}
                            onChange={(e) => setRequiredTests(e.target.value)}
                            placeholder="e.g. CBC, X-Ray Chest..."
                            style={inputStyle}
                            disabled={!canEdit}
                        />
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', marginBottom: '10px' }}><strong>Prescription / Medicines *</strong></label>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', minWidth: '600px' }}>
                                <thead>
                                    <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0' }}>Medicine Name</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0' }}>Morning</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0' }}>Afternoon</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0' }}>Night</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0' }}>Duration</th>
                                        <th style={{ padding: '12px', border: '1px solid #e2e8f0' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {medicines.map((m, idx) => (
                                        <tr key={idx}>
                                            <td style={{ padding: '8px', border: '1px solid #e2e8f0', position: 'relative' }}
                                                ref={el => suggestionRefs.current[idx] = el}
                                            >
                                                <input
                                                    value={m.name}
                                                    onChange={(e) => handleMedicineNameChange(idx, e.target.value, e.target)}
                                                    onFocus={(e) => {
                                                        if (m.name.trim()) handleMedicineNameChange(idx, m.name, e.target);
                                                    }}
                                                    placeholder="e.g. Paracetamol"
                                                    style={{ ...inputStyle, marginTop: 0 }}
                                                    disabled={!canEdit}
                                                    autoComplete="off"
                                                />
                                                {/* Autocomplete dropdown — rendered at fixed position to escape overflow:auto */}
                                                {canEdit && suggestions[idx] && suggestions[idx].length > 0 && dropdownPos[idx] && (
                                                    <ul style={{
                                                        position: 'fixed',
                                                        top: dropdownPos[idx].top,
                                                        left: dropdownPos[idx].left,
                                                        width: dropdownPos[idx].width,
                                                        zIndex: 99999,
                                                        background: 'white',
                                                        border: '1px solid #d1d5db',
                                                        borderRadius: '0 0 8px 8px',
                                                        margin: 0,
                                                        padding: 0,
                                                        listStyle: 'none',
                                                        boxShadow: '0 8px 16px -4px rgba(0,0,0,0.15)',
                                                        maxHeight: '190px',
                                                        overflowY: 'auto'
                                                    }}>
                                                        {suggestions[idx].map((sug) => (
                                                            <li
                                                                key={sug.id}
                                                                onMouseDown={() => selectSuggestion(idx, sug)}
                                                                style={{
                                                                    padding: '9px 14px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    borderBottom: '1px solid #f3f4f6',
                                                                    display: 'flex',
                                                                    justifyContent: 'space-between',
                                                                    alignItems: 'center'
                                                                }}
                                                                onMouseEnter={(e) => e.currentTarget.style.background = '#f5f3ff'}
                                                                onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                                                            >
                                                                <span style={{ fontWeight: '500', color: '#1e293b' }}>
                                                                    <i className="fas fa-pills" style={{ color: '#7c3aed', marginRight: '8px', fontSize: '11px' }}></i>
                                                                    {sug.name}
                                                                </span>
                                                                <span style={{ fontSize: '11px', color: '#16a34a', fontWeight: '600' }}>
                                                                    ₹{parseFloat(sug.price_per_packet).toFixed(2)}/pkt
                                                                </span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </td>
                                            <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>
                                                <select
                                                    value={m.morning}
                                                    onChange={(e) => handleMedicineChange(idx, 'morning', e.target.value)}
                                                    style={{ ...inputStyle, marginTop: 0 }}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="">-</option>
                                                    <option value="Before Breakfast">Before Breakfast</option>
                                                    <option value="After Breakfast">After Breakfast</option>
                                                </select>
                                            </td>
                                            <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>
                                                <select
                                                    value={m.afternoon}
                                                    onChange={(e) => handleMedicineChange(idx, 'afternoon', e.target.value)}
                                                    style={{ ...inputStyle, marginTop: 0 }}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="">-</option>
                                                    <option value="Before Lunch">Before Lunch</option>
                                                    <option value="After Lunch">After Lunch</option>
                                                </select>
                                            </td>
                                            <td style={{ padding: '8px', border: '1px solid #e2e8f0' }}>
                                                <select
                                                    value={m.night}
                                                    onChange={(e) => handleMedicineChange(idx, 'night', e.target.value)}
                                                    style={{ ...inputStyle, marginTop: 0 }}
                                                    disabled={!canEdit}
                                                >
                                                    <option value="">-</option>
                                                    <option value="Before Dinner">Before Dinner</option>
                                                    <option value="After Dinner">After Dinner</option>
                                                </select>
                                            </td>
                                            <td style={{ padding: '8px', border: '1px solid #e2e8f0', width: '100px' }}>
                                                <input
                                                    type="text"
                                                    value={m.duration}
                                                    onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                                                    placeholder="Days"
                                                    style={{ ...inputStyle, marginTop: 0 }}
                                                    disabled={!canEdit}
                                                />
                                            </td>
                                            <td style={{ padding: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                                {medicines.length > 1 && (
                                                    <button
                                                        onClick={() => removeMedicineRow(idx)}
                                                        style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer' }}
                                                        disabled={!canEdit}
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <button
                            onClick={addMedicineRow}
                            style={{
                                marginTop: '15px',
                                background: '#f8fafc',
                                border: '1px dashed #cbd5e1',
                                padding: '10px',
                                borderRadius: '8px',
                                width: '100%',
                                color: '#64748b',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}
                            disabled={!canEdit}
                        >
                            <i className="fas fa-plus"></i> Add Medicine
                        </button>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label><strong>Private Notes</strong></label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Private notes for future reference..."
                            style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                            disabled={!canEdit}
                        />
                    </div>

                    <button
                        onClick={completeSession}
                        className="btn btn-primary"
                        disabled={!canEdit}
                        style={{
                            width: '100%',
                            background: !canEdit ? '#9ca3af' : '#16a34a',
                            padding: '16px',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '10px',
                            cursor: !canEdit ? 'not-allowed' : 'pointer'
                        }}
                    >
                        <i className="fas fa-check-double"></i> {canEdit ? 'Complete & Save Record' : 'Session Locked'}
                    </button>
                </div>

            </div>
        </>
    );
};

export default PatientSession;
