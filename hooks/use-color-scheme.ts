import { useTheme } from '@/context/ThemeContext';

export function useColorScheme() {
    try {
        const { theme } = useTheme();
        return theme;
    } catch (e) {
        // If used outside ThemeProvider, fallback to nothing or a default
        return 'light';
    }
}
