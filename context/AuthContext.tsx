import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import api from '../services/api';

interface AuthContextType {
    user: any;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    register: (name: string, email: string, password: string, phone?: string, dateOfBirth?: string, location?: string) => Promise<{ success: boolean; message?: string }>;
    logout: () => void;
    updateProfile: (data: any) => Promise<{ success: boolean; message?: string }>;
    isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<any>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Check if user is logged in on mount
    useEffect(() => {
        const checkAuth = async () => {
            const savedToken = await AsyncStorage.getItem('token');
            if (savedToken) {
                try {
                    api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
                    const response = await api.get('/auth/me');
                    setUser(response.data.data.user);
                    setToken(savedToken);
                } catch (error) {
                    console.error('Auth check failed:', error);
                    await AsyncStorage.removeItem('token');
                    delete api.defaults.headers.common['Authorization'];
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { token: newToken, user: userData } = response.data;

            await AsyncStorage.setItem('token', newToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            setToken(newToken);
            setUser(userData);

            return { success: true };
        } catch (error: any) {
            let message = 'Login failed';
            if (error.response) {
                // The server responded with a status code that falls out of the range of 2xx
                message = error.response.data?.message || 'Invalid credentials';
            } else if (error.request) {
                // The request was made but no response was received
                message = 'Server unreachable. Please check if your backend is running and the IP address in services/api.ts is correct.';
                console.log('Network Error details:', error.request);
            } else {
                // Something happened in setting up the request that triggered an Error
                message = error.message;
            }
            Alert.alert('Error', message);
            return { success: false, message };
        }
    };

    const register = async (name: string, email: string, password: string, phone?: string, dateOfBirth?: string, location?: string) => {
        try {
            const response = await api.post('/auth/register', { name, email, password, phone, dateOfBirth, location });
            const { token: newToken, user: userData } = response.data;

            await AsyncStorage.setItem('token', newToken);
            api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            setToken(newToken);
            setUser(userData);

            return { success: true };
        } catch (error: any) {
            const message = error.response?.data?.message || 'Registration failed';
            Alert.alert('Error', message);
            return { success: false, message };
        }
    };

    const logout = async () => {
        await AsyncStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        setToken(null);
        setUser(null);
    };

    const updateProfile = async (data: any) => {
        try {
            const response = await api.put('/auth/me', data);
            setUser(response.data.data.user);
            Alert.alert('Success', 'Profile updated!');
            return { success: true };
        } catch (error: any) {
            const message = error.response?.data?.message || 'Update failed';
            Alert.alert('Error', message);
            return { success: false, message };
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            loading,
            login,
            register,
            logout,
            updateProfile,
            isAdmin: user?.role === 'admin'
        }}>
            {children}
        </AuthContext.Provider>
    );
};
