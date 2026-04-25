import React, { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('kanban_token');
        const userData = localStorage.getItem('kanban_user');
        
        if (token && userData) {
            setUser(JSON.parse(userData));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const res = await api.post('/login', { email, password });
        localStorage.setItem('kanban_token', res.data.token);
        localStorage.setItem('kanban_user', JSON.stringify(res.data.user));
        setUser(res.data.user);
    };

    const logout = () => {
        localStorage.removeItem('kanban_token');
        localStorage.removeItem('kanban_user');
        setUser(null);
    };

    const updateUser = (data) => {
        const newUser = { ...user, ...data };
        setUser(newUser);
        localStorage.setItem('kanban_user', JSON.stringify(newUser));
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};
