import React from 'react';

/**
 * StatusBadge Component
 * Displays a colored badge for appointment/prescription status
 * 
 * @param {string} status - Status text (Pending, Confirmed, Rejected, Completed, etc.)
 * @param {string} size - Size variant (sm, md, lg) - default: md
 */
const StatusBadge = ({ status, size = 'md' }) => {
    const statusConfig = {
        'Pending': {
            color: '#f59e0b',
            bg: '#fef3c7',
            icon: 'clock'
        },
        'Confirmed': {
            color: '#10b981',
            bg: '#d1fae5',
            icon: 'check-circle'
        },
        'Rejected': {
            color: '#ef4444',
            bg: '#fee2e2',
            icon: 'times-circle'
        },
        'Completed': {
            color: '#8b5cf6',
            bg: '#ede9fe',
            icon: 'check-double'
        },
        'Waiting': {
            color: '#f59e0b',
            bg: '#fef3c7',
            icon: 'clock'
        },
        'In Session': {
            color: '#3b82f6',
            bg: '#dbeafe',
            icon: 'stethoscope'
        },
        'Closed': {
            color: '#6b7280',
            bg: '#f3f4f6',
            icon: 'lock'
        }
    };

    const config = statusConfig[status] || {
        color: '#6b7280',
        bg: '#f3f4f6',
        icon: 'info-circle'
    };

    const sizeStyles = {
        sm: { padding: '0.125rem 0.5rem', fontSize: '0.75rem' },
        md: { padding: '0.25rem 0.75rem', fontSize: '0.875rem' },
        lg: { padding: '0.375rem 1rem', fontSize: '1rem' }
    };

    return (
        <span style={{
            background: config.bg,
            color: config.color,
            ...sizeStyles[size],
            borderRadius: '9999px',
            fontWeight: '600',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem',
            whiteSpace: 'nowrap'
        }}>
            <i className={`fas fa-${config.icon}`} aria-hidden="true"></i>
            {status}
        </span>
    );
};

export default StatusBadge;
