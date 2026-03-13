import React, { useState, useEffect } from 'react';

/**
 * SearchBar Component
 * 
 * A reusable search input with debouncing and clear functionality
 * 
 * @param {string} value - Current search value
 * @param {function} onChange - Callback when search value changes
 * @param {string} placeholder - Placeholder text
 * @param {number} debounceMs - Debounce delay in milliseconds (default: 300)
 */
const SearchBar = ({ value, onChange, placeholder = 'Search...', debounceMs = 300 }) => {
    const [localValue, setLocalValue] = useState(value);

    // Debounce effect
    useEffect(() => {
        const timer = setTimeout(() => {
            onChange(localValue);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [localValue, debounceMs, onChange]);

    // Sync with external value changes
    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    const handleClear = () => {
        setLocalValue('');
        onChange('');
    };

    return (
        <div style={{
            position: 'relative',
            marginBottom: '20px',
            maxWidth: '500px'
        }}>
            <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center'
            }}>
                <i
                    className="fas fa-search"
                    style={{
                        position: 'absolute',
                        left: '16px',
                        color: '#9ca3af',
                        fontSize: '16px',
                        pointerEvents: 'none'
                    }}
                />
                <input
                    type="text"
                    value={localValue}
                    onChange={(e) => setLocalValue(e.target.value)}
                    placeholder={placeholder}
                    style={{
                        width: '100%',
                        padding: '12px 45px 12px 45px',
                        borderRadius: '10px',
                        border: '2px solid #e5e7eb',
                        fontSize: '15px',
                        transition: 'all 0.3s',
                        outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                {localValue && (
                    <button
                        onClick={handleClear}
                        style={{
                            position: 'absolute',
                            right: '12px',
                            background: 'none',
                            border: 'none',
                            color: '#9ca3af',
                            cursor: 'pointer',
                            padding: '4px 8px',
                            fontSize: '16px',
                            transition: 'color 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#ef4444'}
                        onMouseLeave={(e) => e.target.style.color = '#9ca3af'}
                        title="Clear search"
                    >
                        <i className="fas fa-times-circle" />
                    </button>
                )}
            </div>
            {localValue && (
                <div style={{
                    fontSize: '13px',
                    color: '#6b7280',
                    marginTop: '6px',
                    paddingLeft: '4px'
                }}>
                    <i className="fas fa-filter" style={{ marginRight: '6px' }} />
                    Filtering results...
                </div>
            )}
        </div>
    );
};

export default SearchBar;
