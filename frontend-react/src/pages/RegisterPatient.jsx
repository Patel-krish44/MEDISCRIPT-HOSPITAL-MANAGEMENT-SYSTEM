import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
import toast from 'react-hot-toast';

const RegisterPatient = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        dob: '',
        address: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name || !formData.email || !formData.password) {
            toast.error('Please fill in all required fields (Name, Email, Password)');
            return;
        }

        setLoading(true);
        const loadingToast = toast.loading('Registering patient...');
        try {
            const res = await API.post('/registerPatientByReceptionist', formData);

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success(`Patient registered successfully! Patient ID: ${res.data.patient_id}`, {
                    duration: 6000
                });
                toast.info(`Credentials - Email: ${formData.email}, Password: ${formData.password}`, {
                    duration: 8000
                });
                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    phone: '',
                    dob: '',
                    address: ''
                });
                navigate('/receptionist-dashboard');
            } else {
                toast.error(res.data.message || 'Registration failed');
            }
        } catch (err) {
            console.error(err);
            toast.dismiss(loadingToast);
            toast.error('Error registering patient');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-user-plus"></i> Register New Patient</div>
                <div className="header-actions">
                    <Link to="/receptionist-dashboard"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container" style={{ maxWidth: '700px' }}>
                <div style={{
                    background: 'white',
                    padding: '40px',
                    borderRadius: '20px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                    border: '1px solid rgba(255,255,255,0.5)'
                }}>
                    <h2 style={{ marginBottom: '30px', textAlign: 'center' }}>Patient Registration Form</h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                                Full Name <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter patient's full name"
                                required
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '16px',
                                    transition: 'all 0.3s'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                                Email Address <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="patient@example.com"
                                required
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '16px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                                Password <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <input
                                type="text"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a password for the patient"
                                required
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '16px'
                                }}
                            />
                            <small style={{ color: '#6b7280', fontSize: '13px' }}>
                                This password will be shared with the patient
                            </small>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="10-digit mobile number"
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '16px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                                Date of Birth
                            </label>
                            <input
                                type="date"
                                name="dob"
                                value={formData.dob}
                                onChange={handleChange}
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '16px'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#374151' }}>
                                Address
                            </label>
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Enter patient's address"
                                rows="3"
                                style={{
                                    width: '100%',
                                    padding: '12px 16px',
                                    border: '2px solid #e5e7eb',
                                    borderRadius: '10px',
                                    fontSize: '16px',
                                    fontFamily: 'inherit',
                                    resize: 'vertical'
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '14px', fontSize: '16px' }}
                        >
                            {loading ? 'Registering...' : '✓ Register Patient'}
                        </button>
                    </form>

                    <div style={{
                        marginTop: '25px',
                        padding: '15px',
                        background: '#f0f9ff',
                        borderRadius: '10px',
                        border: '1px solid #bfdbfe'
                    }}>
                        <i className="fas fa-info-circle" style={{ color: '#3b82f6', marginRight: '8px' }}></i>
                        <strong>Note:</strong> After registration, make sure to share the email and password with the patient securely.
                    </div>
                </div>
            </div>
        </>
    );
};

export default RegisterPatient;
