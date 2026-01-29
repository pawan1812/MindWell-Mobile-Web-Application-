import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'expo-router';
import { ChevronRight, Info, LogOut, Moon, Settings, Shield, Sun, User } from 'lucide-react-native';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const { theme, mode, setMode, toggleTheme } = useTheme();
    const router = useRouter();
    const colors = Colors[theme];

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', style: 'destructive', onPress: logout }
            ]
        );
    };

    const renderMenuItem = (icon: any, title: string, subtitle?: string, onPress?: () => void) => (
        <TouchableOpacity
            style={[styles.menuItem, { borderBottomColor: colors.border }]}
            onPress={onPress}
            disabled={!onPress}
        >
            <View style={[styles.menuIcon, { backgroundColor: colors.backgroundSecondary }]}>
                {icon}
            </View>
            <View style={styles.menuText}>
                <ThemedText style={styles.menuTitle}>{title}</ThemedText>
                {subtitle && <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
            </View>
            <ChevronRight size={20} color={colors.icon} />
        </TouchableOpacity>
    );

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                        <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
                    </View>
                    <ThemedText type="title" style={styles.name}>{user?.name}</ThemedText>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>

                    <TouchableOpacity
                        style={[styles.editBtn, { borderColor: colors.primary }]}
                        onPress={() => router.push('/profile/personal-info')}
                    >
                        <Text style={{ color: colors.primary, fontWeight: '600' }}>Edit Profile</Text>
                    </TouchableOpacity>
                </View>

                {/* Appearance Settings */}
                <View style={styles.section}>
                    <ThemedText style={styles.sectionLabel}>Appearance</ThemedText>
                    <View style={[styles.menuCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                        <View style={[styles.menuItem, { borderBottomColor: colors.border }]}>
                            <View style={[styles.menuIcon, { backgroundColor: colors.background }]}>
                                {theme === 'dark' ? <Moon size={20} color={colors.primary} /> : <Sun size={20} color={colors.primary} />}
                            </View>
                            <View style={styles.menuText}>
                                <ThemedText style={styles.menuTitle}>Dark Mode</ThemedText>
                                <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>
                                    Currently using {mode === 'system' ? 'System Settings' : theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                                </Text>
                            </View>
                            <Switch
                                value={theme === 'dark'}
                                onValueChange={toggleTheme}
                                trackColor={{ false: '#767577', true: colors.primary + '80' }}
                                thumbColor={theme === 'dark' ? colors.primary : '#f4f3f4'}
                            />
                        </View>

                        <View style={styles.menuItem}>
                            <View style={[styles.menuIcon, { backgroundColor: colors.background }]}>
                                <Settings size={20} color={colors.textSecondary} />
                            </View>
                            <View style={styles.textRow}>
                                <ThemedText style={styles.menuTitle}>Use System Settings</ThemedText>
                                <Switch
                                    value={mode === 'system'}
                                    onValueChange={() => setMode(mode === 'system' ? (theme === 'dark' ? 'dark' : 'light') : 'system')}
                                    trackColor={{ false: '#767577', true: colors.primary + '80' }}
                                    thumbColor={mode === 'system' ? colors.primary : '#f4f3f4'}
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {/* Account Settings */}
                <View style={styles.section}>
                    <ThemedText style={styles.sectionLabel}>Account Settings</ThemedText>
                    <View style={[styles.menuCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                        {renderMenuItem(<User size={20} color={colors.primary} />, 'Personalized Information', 'Change your name and info', () => router.push('/profile/personal-info'))}
                        {renderMenuItem(<Shield size={20} color="#10b981" />, 'Security', 'Password and authentication', () => router.push('/profile/security'))}
                        {user?.role === 'admin' && renderMenuItem(<Settings size={20} color="#f59e0b" />, 'Admin Panel', 'Manage platform and users', () => router.push('/admin'))}
                    </View>
                </View>

                {/* App Info */}
                <View style={styles.section}>
                    <ThemedText style={styles.sectionLabel}>About</ThemedText>
                    <View style={[styles.menuCard, { backgroundColor: colors.backgroundSecondary, borderColor: colors.border }]}>
                        {renderMenuItem(<Info size={20} color={colors.primary} />, 'Support Resources', 'Crisis lines and professional help', () => router.push('/(tabs)/resources'))}
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    style={[styles.logoutBtn, { backgroundColor: colors.error + '15' }]}
                    onPress={handleLogout}
                >
                    <LogOut size={20} color={colors.error} />
                    <Text style={[styles.logoutText, { color: colors.error }]}>Log Out</Text>
                </TouchableOpacity>

                <Text style={[styles.version, { color: colors.textSecondary }]}>Version 1.0.0</Text>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 40,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    avatarText: {
        fontSize: 40,
        color: '#fff',
        fontWeight: 'bold',
    },
    name: {
        fontSize: 24,
        marginBottom: 4,
    },
    email: {
        fontSize: 16,
        marginBottom: 16,
    },
    editBtn: {
        paddingHorizontal: 24,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
    },
    section: {
        marginBottom: 24,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 12,
        marginLeft: 4,
        opacity: 0.6,
    },
    menuCard: {
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
    },
    textRow: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    menuIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    menuText: {
        flex: 1,
    },
    menuTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    menuSubtitle: {
        fontSize: 12,
        marginTop: 2,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16,
        marginTop: 20,
        gap: 10,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    version: {
        textAlign: 'center',
        marginTop: 32,
        fontSize: 12,
    }
});
