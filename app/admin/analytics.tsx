import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { Stack, useRouter } from 'expo-router';
import { AlertCircle, ChevronLeft, Frown, Meh, Smile, TrendingUp } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function PlatformAnalytics() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [analytics, setAnalytics] = useState<any>(null);

    const fetchAnalytics = async () => {
        try {
            const response = await api.get('/admin/analytics/stress?days=30');
            setAnalytics(response.data.data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            Alert.alert('Error', 'Failed to fetch platform analytics');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const getMoodColor = (mood: string) => {
        switch (mood.toLowerCase()) {
            case 'happy': return '#10b981';
            case 'sad': return '#ef4444';
            case 'angry': return '#f59e0b';
            case 'stressed': return '#eb4d4b';
            case 'calm': return '#4a90e2';
            default: return theme.textSecondary;
        }
    };

    const renderMoodIcon = (mood: string) => {
        const color = getMoodColor(mood);
        switch (mood.toLowerCase()) {
            case 'happy': case 'calm': return <Smile size={16} color={color} />;
            case 'sad': case 'angry': case 'stressed': return <Frown size={16} color={color} />;
            default: return <Meh size={16} color={color} />;
        }
    };

    if (loading) {
        return (
            <ThemedView style={styles.centered}>
                <ActivityIndicator size="large" color={theme.primary} />
            </ThemedView>
        );
    }

    const { overall, moodDistribution, highStressUsers } = analytics || {};

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Platform Analytics',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 10 }}>
                        <ChevronLeft size={24} color={theme.text} />
                    </TouchableOpacity>
                ),
                headerStyle: { backgroundColor: theme.background },
                headerTitleStyle: { color: theme.text }
            }} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAnalytics(); }} tintColor={theme.primary} />}
            >
                <View style={[styles.summaryHeader, { backgroundColor: theme.primary + '10' }]}>
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryVal, { color: theme.primary }]}>{overall?.averageStress?.toFixed(1) || 0}</Text>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Avg. Stress</Text>
                    </View>
                    <View style={[styles.divider, { backgroundColor: theme.border }]} />
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryVal, { color: '#eb4d4b' }]}>{overall?.highStressCount || 0}</Text>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Critical Cases</Text>
                    </View>
                    <View style={[styles.divider, { backgroundColor: theme.border }]} />
                    <View style={styles.summaryItem}>
                        <Text style={[styles.summaryVal, { color: theme.text }]}>{overall?.totalEntries || 0}</Text>
                        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Logs</Text>
                    </View>
                </View>

                {/* Mood Distribution */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Smile size={20} color={theme.primary} />
                        <ThemedText style={styles.sectionTitle}>Mood Distribution</ThemedText>
                    </View>
                    <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                        {moodDistribution?.map((item: any, index: number) => {
                            const percentage = Math.round((item.count / overall.totalEntries) * 100);
                            return (
                                <View key={item._id} style={styles.moodRow}>
                                    <View style={styles.moodLabelRow}>
                                        <View style={styles.moodIconWrap}>
                                            {renderMoodIcon(item._id)}
                                            <Text style={[styles.moodName, { color: theme.text }]}>{item._id}</Text>
                                        </View>
                                        <Text style={[styles.moodPercent, { color: theme.textSecondary }]}>{percentage}%</Text>
                                    </View>
                                    <View style={[styles.barBg, { backgroundColor: theme.border }]}>
                                        <View style={[styles.barFill, { width: `${percentage}%`, backgroundColor: getMoodColor(item._id) }]} />
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* High Stress Users */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <AlertCircle size={20} color="#eb4d4b" />
                        <ThemedText style={styles.sectionTitle}>Users Needing Attention</ThemedText>
                    </View>
                    <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                        {highStressUsers?.length > 0 ? highStressUsers.map((u: any) => (
                            <View key={u.userId} style={[styles.userRow, { borderBottomColor: theme.border }]}>
                                <View style={styles.userMain}>
                                    <Text style={[styles.userName, { color: theme.text }]}>{u.userName}</Text>
                                    <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{u.email}</Text>
                                </View>
                                <View style={styles.userStats}>
                                    <Text style={[styles.userStress, { color: '#eb4d4b' }]}>{u.averageStress} Avg</Text>
                                    <Text style={[styles.userLogs, { color: theme.textSecondary }]}>{u.highStressCount} logs</Text>
                                </View>
                            </View>
                        )) : (
                            <Text style={{ textAlign: 'center', padding: 20, color: theme.textSecondary }}>No critical cases found in the last 30 days.</Text>
                        )}
                    </View>
                </View>

                <View style={styles.infoBox}>
                    <TrendingUp size={16} color={theme.primary} />
                    <Text style={{ color: theme.textSecondary, fontSize: 13, marginLeft: 8 }}>
                        Data reflects the last 30 days of platform usage.
                    </Text>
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
    summaryHeader: {
        flexDirection: 'row',
        padding: 24,
        borderRadius: 24,
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    summaryItem: {
        alignItems: 'center',
        flex: 1,
    },
    summaryVal: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    summaryLabel: {
        fontSize: 11,
        textTransform: 'uppercase',
        marginTop: 4,
        fontWeight: '600',
    },
    divider: {
        width: 1,
        height: '60%',
        alignSelf: 'center',
    },
    section: {
        marginBottom: 32,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    card: {
        padding: 20,
        borderRadius: 24,
        borderWidth: 1,
    },
    moodRow: {
        marginBottom: 16,
    },
    moodLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    moodIconWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    moodName: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    moodPercent: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    barBg: {
        height: 8,
        borderRadius: 4,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 4,
    },
    userRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    userMain: {
        flex: 1,
    },
    userName: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    userEmail: {
        fontSize: 12,
        marginTop: 2,
    },
    userStats: {
        alignItems: 'flex-end',
    },
    userStress: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    userLogs: {
        fontSize: 12,
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    }
});
