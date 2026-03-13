import React from 'react';

/**
 * PrintButton Component
 * 
 * A reusable print button that triggers the browser's print dialog
 * 
 * @param {string} label - Button label (default: 'Print')
 * @param {string} className - Additional CSS classes
 * @param {object} style - Additional inline styles
 */
const PrintButton = ({ label = 'Print', className = '', style = {} }) => {
    const handlePrint = () => {
        window.print();
    };

    return (
        <button
            onClick={handlePrint}
            className={`btn ${className}`}
            style={{
                background: '#6366f1',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                ...style
            }}
            onMouseEnter={(e) => e.target.style.background = '#4f46e5'}
            onMouseLeave={(e) => e.target.style.background = '#6366f1'}
        >
            <i className="fas fa-print" />
            {label}
        </button>
    );
};

export default PrintButton;
