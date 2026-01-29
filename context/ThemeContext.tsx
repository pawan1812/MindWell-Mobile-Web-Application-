import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useDeviceColorScheme } from 'react-native';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
    theme: 'light' | 'dark';
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const deviceColorScheme = useDeviceColorScheme() ?? 'light';
    const [mode, setModeState] = useState<ThemeMode>('system');
    const [theme, setTheme] = useState<'light' | 'dark'>(deviceColorScheme);

    // Load saved theme preference
    useEffect(() => {
        const loadTheme = async () => {
            const savedMode = await AsyncStorage.getItem('themeMode');
            if (savedMode) {
                setModeState(savedMode as ThemeMode);
            }
        };
        loadTheme();
    }, []);

    // Update effective theme when mode or device setting changes
    useEffect(() => {
        if (mode === 'system') {
            setTheme(deviceColorScheme);
        } else {
            setTheme(mode);
        }
    }, [mode, deviceColorScheme]);

    const setMode = async (newMode: ThemeMode) => {
        setModeState(newMode);
        await AsyncStorage.setItem('themeMode', newMode);
    };

    const toggleTheme = () => {
        const newMode = theme === 'light' ? 'dark' : 'light';
        setMode(newMode);
    };

    return (
        <ThemeContext.Provider value={{
            theme,
            mode,
            setMode,
            toggleTheme
        }}>
            {children}
        </ThemeContext.Provider>
    );
};
