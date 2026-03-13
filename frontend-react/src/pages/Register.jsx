import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Patient'
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const res = await API.post('/register', formData);
            if (res.data.success) {
                setSuccess('Registration successful! Redirecting to login...');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setError(res.data.message || 'Registration failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h2>
                    <i className="fas fa-user-plus" style={{ marginRight: '0.5rem' }}></i>
                    Create Account
                </h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                    Join MediScript today
                </p>
                {error && (
                    <div style={{
                        padding: '0.75rem',
                        background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
                        color: '#991b1b',
                        borderRadius: 'var(--radius-lg)',
                        marginBottom: '1rem',
                        textAlign: 'center',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                    }}>
                        <i className="fas fa-exclamation-circle" style={{ marginRight: '0.5rem' }}></i>
                        {error}
                    </div>
                )}
                {success && (
                    <div style={{
                        padding: '0.75rem',
                        background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
                        color: '#166534',
                        borderRadius: 'var(--radius-lg)',
                        marginBottom: '1rem',
                        textAlign: 'center',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                    }}>
                        <i className="fas fa-check-circle" style={{ marginRight: '0.5rem' }}></i>
                        {success}
                    </div>
                )}
                <form onSubmit={handleSubmit}>
                    <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                        <i className="fas fa-user" style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)',
                            fontSize: '1rem'
                        }}></i>
                        <input
                            type="text"
                            name="name"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            style={{ paddingLeft: '2.75rem' }}
                        />
                    </div>
                    <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                        <i className="fas fa-envelope" style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)',
                            fontSize: '1rem'
                        }}></i>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            style={{ paddingLeft: '2.75rem' }}
                        />
                    </div>
                    <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                        <i className="fas fa-lock" style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)',
                            fontSize: '1rem'
                        }}></i>
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            style={{ paddingLeft: '2.75rem' }}
                        />
                    </div>
                    <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                        <i className="fas fa-user-tag" style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)',
                            fontSize: '1rem'
                        }}></i>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            style={{ paddingLeft: '2.75rem' }}
                        >
                            <option value="Patient">👤 Patient</option>
                            <option value="Doctor">👨‍⚕️ Doctor</option>
                            <option value="Receptionist">💼 Receptionist</option>
                            <option value="Pharmacist">💊 Pharmacist</option>
                        </select>
                    </div>
                    <button type="submit" style={{ background: 'var(--success-gradient)' }}>
                        <i className="fas fa-user-plus" style={{ marginRight: '0.5rem' }}></i>
                        Create Account
                    </button>
                </form>
                <p className="link">
                    Already have an account? <Link to="/login">Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
