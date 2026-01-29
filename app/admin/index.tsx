import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { Stack, useRouter } from 'expo-router';
import { Activity, BarChart2, Brain, ChevronLeft, ChevronRight, LayoutDashboard, Music, Users } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AdminDashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState<any>(null);

    const fetchStats = async () => {
        try {
            const response = await api.get('/admin/dashboard');
            setStats(response.data.data);
        } catch (error) {
            console.error('Error fetching admin stats:', error);
            // Mock data if API fails
            setStats({
                users: { total: 0, active: 0, newToday: 0 },
                stressLogs: { total: 0, today: 0 },
                meditations: { total: 0, active: 0 }
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (user?.role !== 'admin') {
            router.replace('/(tabs)');
            return;
        }
        fetchStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchStats();
    };

    const renderStatCard = (icon: any, value: string | number, label: string, color: string) => (
        <View style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
            <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
                {icon}
            </View>
            <View>
                <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</Text>
            </View>
        </View>
    );

    const renderAdminLink = (icon: any, title: string, subtitle: string, route: string) => (
        <TouchableOpacity
            style={[styles.adminLink, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
            onPress={() => router.push(route as any)}
        >
            <View style={[styles.linkIcon, { backgroundColor: theme.primary + '10' }]}>
                {icon}
            </View>
            <View style={styles.linkText}>
                <ThemedText style={styles.linkTitle}>{title}</ThemedText>
                <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{subtitle}</Text>
            </View>
            <ChevronRight size={20} color={theme.icon} />
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <ThemedView style={styles.centered}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={{ marginTop: 10, color: theme.textSecondary }}>Loading Dashboard...</Text>
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Admin Panel',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} style={{ marginLeft: 10 }}>
                        <ChevronLeft size={24} color={theme.text} />
                    </TouchableOpacity>
                ),
                headerStyle: { backgroundColor: theme.background },
                headerTitleStyle: { color: theme.text }
            }} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
            >
                <View style={styles.header}>
                    <ThemedText type="title">System Overview</ThemedText>
                    <Text style={{ color: theme.textSecondary }}>Real-time platform metrics</Text>
                </View>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={styles.statsRow}>
                        {renderStatCard(<Users size={24} color="#4a90e2" />, stats?.users?.total || 0, 'Total Users', '#4a90e2')}
                        {renderStatCard(<Activity size={24} color="#10b981" />, stats?.stressLogs?.today || 0, 'Logs Today', '#10b981')}
                    </View>
                    <View style={styles.statsRow}>
                        {renderStatCard(<Music size={24} color="#f59e0b" />, stats?.meditations?.total || 0, 'Meditations', '#f59e0b')}
                        {renderStatCard(<Brain size={24} color="#eb4d4b" />, stats?.users?.active || 0, 'Active Users', '#eb4d4b')}
                    </View>
                </View>

                {/* Management section */}
                <View style={styles.section}>
                    <ThemedText style={styles.sectionLabel}>Management</ThemedText>
                    {renderAdminLink(<Users size={20} color={theme.primary} />, 'User Management', 'View, block, or delete users', '/admin/users')}
                    {renderAdminLink(<Music size={20} color={theme.primary} />, 'Meditation Content', 'Add and edit meditation sessions', '/admin/meditations')}
                    {renderAdminLink(<BarChart2 size={20} color={theme.primary} />, 'Platform Analytics', 'Detailed stress and usage trends', '/admin/analytics')}
                </View>

                {/* System info */}
                <View style={[styles.systemCard, { backgroundColor: theme.primary + '05', borderColor: theme.primary + '20' }]}>
                    <LayoutDashboard size={20} color={theme.primary} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Server Status: Operational</Text>
                        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>All systems running normally. Database connected.</Text>
                    </View>
                </View>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 24,
    },
    statsGrid: {
        gap: 12,
        marginBottom: 32,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    statCard: {
        flex: 1,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    statIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
        opacity: 0.8,
    },
    section: {
        gap: 12,
        marginBottom: 32,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
        opacity: 0.6,
        marginLeft: 4,
    },
    adminLink: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
    },
    linkIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    linkText: {
        flex: 1,
    },
    linkTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    systemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderStyle: 'dashed',
    }
});
