// Utility functions for date and time formatting

/**
 * Format ISO date string to readable format
 * @param {string} isoString - ISO date string
 * @returns {string} Formatted date (e.g., "Jan 15, 2024")
 */
export const formatDate = (isoString) => {
    if (!isoString) return '';
    try {
        return new Date(isoString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        return '';
    }
};

/**
 * Format time string (HH:MM:SS or HH:MM)
 * @param {string} timeString - Time string
 * @returns {string} Formatted time (HH:MM)
 */
export const formatTime = (timeString) => {
    if (!timeString) return '';
    // Handle HH:MM:SS or HH:MM format
    return timeString.substring(0, 5);
};

/**
 * Format ISO datetime string to readable format
 * @param {string} dateTimeString - ISO datetime string
 * @returns {string} Formatted datetime
 */
export const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    try {
        return new Date(dateTimeString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return '';
    }
};

/**
 * Get relative time (e.g., "2 hours ago", "Just now")
 * @param {string} dateString - ISO date string
 * @returns {string} Relative time string
 */
export const getRelativeTime = (dateString) => {
    if (!dateString) return '';

    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;

        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

        const diffDays = Math.floor(diffHours / 24);
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

        return formatDate(dateString);
    } catch (error) {
        return '';
    }
};

/**
 * Check if a date is today
 * @param {string} dateString - Date string
 * @returns {boolean} True if date is today
 */
export const isToday = (dateString) => {
    if (!dateString) return false;

    try {
        const date = new Date(dateString);
        const today = new Date();
        return date.toDateString() === today.toDateString();
    } catch (error) {
        return false;
    }
};

/**
 * Check if a date is in the past
 * @param {string} dateString - Date string
 * @returns {boolean} True if date is in the past
 */
export const isPastDate = (dateString) => {
    if (!dateString) return false;

    try {
        const date = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date < today;
    } catch (error) {
        return false;
    }
};
