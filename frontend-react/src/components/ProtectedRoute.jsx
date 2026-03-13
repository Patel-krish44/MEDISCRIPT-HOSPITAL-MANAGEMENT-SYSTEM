import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    // If still loading the auth state, show a loading spinner
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                flexDirection: 'column',
                gap: '16px'
            }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    border: '5px solid #f3f3f3',
                    borderTop: '5px solid #3498db',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                }}></div>
                <style>{`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}</style>
                <p style={{ color: '#666', fontSize: '14px' }}>Loading...</p>
            </div>
        );
    }

    // Not logged in
    if (!user) {
        console.log("ProtectedRoute: No user found, redirecting to login");
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Role check logic
    if (allowedRoles) {
        const userRole = (user.role || '').trim();
        const userRoleNormalized = userRole.toLowerCase();
        const normalizedAllowed = allowedRoles.map(r => r.trim().toLowerCase());
        const isAllowed = normalizedAllowed.includes(userRoleNormalized);

        console.log(`ProtectedRoute: Checking access for ${location.pathname}. Role: "${userRole}", Allowed: ${JSON.stringify(normalizedAllowed)}, isAllowed: ${isAllowed}`);

        if (!isAllowed) {
            console.warn(`ProtectedRoute: UNAUTHORIZED! Role "${userRole}" is not in ${JSON.stringify(normalizedAllowed)}`);

            const roleDashboards = {
                'patient': '/patient-dashboard',
                'doctor': '/doctor-dashboard',
                'receptionist': '/receptionist-dashboard',
                'pharmacist': '/pharmacist-dashboard'
            };

            const target = roleDashboards[userRoleNormalized] || '/';

            if (location.pathname === target) {
                console.log("ProtectedRoute: Already at target dashboard, preventing loop.");
                return children;
            }

            console.log(`ProtectedRoute: Redirecting unauthorized user to their dashboard: ${target}`);
            return <Navigate to={target} replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
