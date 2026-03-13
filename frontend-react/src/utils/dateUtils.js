// Date Utility Functions - Use these to avoid timezone bugs
// Place this file in: frontend-react/src/utils/dateUtils.js

/**
 * Format a date string (YYYY-MM-DD) for display without timezone issues
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export const formatDateSafe = (dateStr, options = {}) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    const defaultOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    };

    return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
};

/**
 * Get today's date in YYYY-MM-DD format without timezone issues
 * @returns {string} Today's date
 */
export const getTodayString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Convert a Date object to YYYY-MM-DD string without timezone issues
 * @param {Date} date - Date object
 * @returns {string} Date string in YYYY-MM-DD format
 */
export const dateToString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Parse a date string to Date object without timezone issues
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {Date} Date object
 */
export const parseDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
};

/**
 * Compare two date strings
 * @param {string} date1 - First date (YYYY-MM-DD)
 * @param {string} date2 - Second date (YYYY-MM-DD)
 * @returns {number} -1 if date1 < date2, 0 if equal, 1 if date1 > date2
 */
export const compareDates = (date1, date2) => {
    if (date1 === date2) return 0;
    return date1 < date2 ? -1 : 1;
};
