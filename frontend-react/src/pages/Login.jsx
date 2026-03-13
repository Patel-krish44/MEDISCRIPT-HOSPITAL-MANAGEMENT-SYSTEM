import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!role) {
            setError('Please select a role');
            return;
        }

        try {
            const res = await API.post('/login', { email, password, role });
            if (res.data.success) {
                login({
                    id: res.data.user_id,
                    name: res.data.name,
                    role: res.data.role
                });
                // Navigate to role-specific dashboard
                const userRole = res.data.role.toLowerCase();
                navigate(`/${userRole}-dashboard`);
            } else {
                setError(res.data.message || 'Invalid email or role');
            }
        } catch (err) {
            setError('Server connection failed. Make sure backend is running.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h2>
                    <i className="fas fa-hospital" style={{ marginRight: '0.5rem' }}></i>
                    MediScript
                </h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                    Sign in to access your dashboard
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
                <form onSubmit={handleSubmit}>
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
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            required
                            style={{ paddingLeft: '2.75rem' }}
                        >
                            <option value="">Select Role</option>
                            <option value="Patient">👤 Patient</option>
                            <option value="Doctor">👨‍⚕️ Doctor</option>
                            <option value="Receptionist">💼 Receptionist</option>
                            <option value="Pharmacist">💊 Pharmacist</option>
                        </select>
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
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ paddingLeft: '2.75rem' }}
                        />
                    </div>
                    <button type="submit">
                        <i className="fas fa-sign-in-alt" style={{ marginRight: '0.5rem' }}></i>
                        Sign In
                    </button>
                </form>
                <p className="link">
                    Don't have an account? <Link to="/register">Create Account</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
