import React from 'react';
import { Link } from 'react-router-dom';

/**
 * EmptyState Component
 * Displays a message when there's no data to show
 * 
 * @param {string} icon - FontAwesome icon name (without fa- prefix)
 * @param {string} title - Main heading text
 * @param {string} description - Descriptive text
 * @param {string} actionLabel - Button text (optional)
 * @param {string} actionLink - Button link (optional)
 */
const EmptyState = ({
    icon = 'inbox',
    title = 'No data found',
    description = '',
    actionLabel = '',
    actionLink = ''
}) => {
    return (
        <div style={{
            textAlign: 'center',
            padding: '3rem',
            background: 'var(--surface-elevated, #ffffff)',
            borderRadius: 'var(--radius-xl, 16px)',
            boxShadow: 'var(--shadow-md, 0 4px 6px rgba(0,0,0,0.1))'
        }}>
            <i
                className={`fas fa-${icon}`}
                style={{
                    fontSize: '3rem',
                    color: 'var(--text-muted, #9ca3af)',
                    marginBottom: '1rem',
                    display: 'block'
                }}
                aria-hidden="true"
            ></i>
            <h3 style={{
                color: 'var(--text-primary, #111827)',
                marginBottom: '0.5rem',
                fontSize: '1.25rem',
                fontWeight: '600'
            }}>
                {title}
            </h3>
            {description && (
                <p style={{
                    color: 'var(--text-secondary, #6b7280)',
                    marginBottom: actionLabel ? '1.5rem' : '0',
                    fontSize: '1rem'
                }}>
                    {description}
                </p>
            )}
            {actionLabel && actionLink && (
                <Link to={actionLink} className="btn btn-primary">
                    <i className="fas fa-plus" style={{ marginRight: '0.5rem' }}></i>
                    {actionLabel}
                </Link>
            )}
        </div>
    );
};

export default EmptyState;
