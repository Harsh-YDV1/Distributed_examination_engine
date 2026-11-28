import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('exam_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const handleUnauthorized = () => {
            setUser(null);
        };
        window.addEventListener('auth:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }, []);

    const login = async (email, password) => {
        setLoading(true);
        try {
            const res = await api.auth.login(email, password);
            
            // res contains { token, email, name, role }
            let userData;
            if (typeof res === 'object' && res.token) {
                userData = {
                    token: res.token,
                    email: res.email || email,
                    name: res.name || email.split('@')[0],
                    role: res.role || 'STUDENT',
                };
            } else {
                // Fallback if plain token string was returned
                userData = {
                    token: res,
                    email,
                    name: email.split('@')[0],
                    role: 'STUDENT',
                };
            }

            localStorage.setItem('exam_auth_token', userData.token);
            localStorage.setItem('exam_user', JSON.stringify(userData));
            setUser(userData);
            return userData;
        } finally {
            setLoading(false);
        }
    };

    const register = async (name, email, password, role) => {
        setLoading(true);
        try {
            const res = await api.auth.register(name, email, password, role);
            return res;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('exam_auth_token');
        localStorage.removeItem('exam_user');
        setUser(null);
    };

    const value = {
        user,
        isAuthenticated: !!user,
        isTeacher: user?.role === 'TEACHER' || user?.role === 'ADMIN',
        isStudent: user?.role === 'STUDENT',
        loading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
