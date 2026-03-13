import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardHeader = ({ title, bgColor }) => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Role-based gradient colors
    const getRoleGradient = () => {
        if (bgColor) return bgColor;

        switch (user?.role) {
            case 'patient':
                return 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)';
            case 'doctor':
                return 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)';
            case 'receptionist':
                return 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)';
            case 'pharmacist':
                return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
            case 'admin':
                return 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
            default:
                return 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)';
        }
    };

    return (
        <div className="header" style={{
            background: getRoleGradient(),
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: '20px',
                fontWeight: '700'
            }}>
                <i className="fas fa-hospital-user" style={{ fontSize: '24px' }}></i>
                <span>{title}</span>
            </div>
            <div className="header-actions" style={{ display: 'flex', gap: '12px' }}>
                <Link
                    to="/profile"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 18px',
                        background: 'rgba(255, 255, 255, 0.15)',
                        borderRadius: '8px',
                        transition: 'all 0.2s',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.transform = 'translateY(0)';
                    }}
                >
                    <i className="fas fa-user"></i> Profile
                </Link>
                <a
                    href="#"
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 18px',
                        background: 'rgba(255, 255, 255, 0.15)',
                        borderRadius: '8px',
                        transition: 'all 0.2s',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                        e.currentTarget.style.transform = 'translateY(0)';
                    }}
                >
                    <i className="fas fa-sign-out-alt"></i> Logout
                </a>
            </div>
        </div>
    );
};

export default DashboardHeader;
