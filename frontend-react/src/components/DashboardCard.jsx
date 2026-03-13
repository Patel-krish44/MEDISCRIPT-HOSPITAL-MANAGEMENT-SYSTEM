import React from 'react';
import { useNavigate } from 'react-router-dom';

const DashboardCard = ({ icon, title, description, link, gradient }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        if (link) navigate(link);
    };

    return (
        <div
            className="card"
            onClick={handleClick}
            style={{
                cursor: link ? 'pointer' : 'default',
                background: 'white',
                padding: '28px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #f3f4f6',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
                if (link) {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.15)';
                }
            }}
            onMouseLeave={(e) => {
                if (link) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                }
            }}
        >
            {/* Gradient background accent */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: gradient || 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)',
                borderRadius: '16px 16px 0 0'
            }}></div>

            <div className="card-icon-wrapper" style={{
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: gradient || 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                boxShadow: '0 8px 16px -4px rgba(59, 130, 246, 0.4)'
            }}>
                <i className={`fas ${icon}`} style={{
                    fontSize: '28px',
                    color: 'white'
                }}></i>
            </div>

            <h3 style={{
                margin: '0 0 12px 0',
                fontSize: '20px',
                fontWeight: '700',
                color: '#111827'
            }}>{title}</h3>

            <p style={{
                margin: 0,
                fontSize: '14px',
                color: '#6b7280',
                lineHeight: '1.6'
            }}>{description}</p>

            {link && (
                <div style={{
                    marginTop: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: '#3b82f6',
                    fontWeight: '600',
                    fontSize: '14px'
                }}>
                    <span>View Details</span>
                    <i className="fas fa-arrow-right" style={{
                        fontSize: '12px',
                        transition: 'transform 0.3s'
                    }}></i>
                </div>
            )}
        </div>
    );
};

export default DashboardCard;
