import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { Plus, Save, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const MOODS = [
    { id: 'happy', emoji: '😊', label: 'Happy' },
    { id: 'calm', emoji: '😌', label: 'Calm' },
    { id: 'neutral', emoji: '😐', label: 'Neutral' },
    { id: 'anxious', emoji: '😰', label: 'Anxious' },
    { id: 'stressed', emoji: '😤', label: 'Stressed' },
    { id: 'sad', emoji: '😢', label: 'Sad' },
    { id: 'tired', emoji: '😴', label: 'Tired' },
    { id: 'hopeful', emoji: '🌟', label: 'Hopeful' },
];

export default function StressTrackerScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [stressLevel, setStressLevel] = useState(5);
    const [mood, setMood] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    const [logs, setLogs] = useState<any[]>([]);
    const [loadingLogs, setLoadingLogs] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const fetchLogs = async () => {
        try {
            const response = await api.get('/stress/my?limit=10');
            setLogs(response.data.data || []);
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoadingLogs(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const handleSubmit = async () => {
        if (!mood) {
            Alert.alert('Error', 'Please select a mood');
            return;
        }

        setLoading(true);
        try {
            await api.post('/stress', {
                stressLevel,
                mood,
                note
            });
            setStressLevel(5);
            setMood('');
            setNote('');
            setShowForm(false);
            fetchLogs();
            Alert.alert('Success', 'Stress log created!');
        } catch (error) {
            Alert.alert('Error', 'Failed to create log');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: string) => {
        Alert.alert(
            'Delete Entry',
            'Are you sure you want to delete this entry?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/stress/${id}`);
                            fetchLogs();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete entry');
                        }
                    }
                }
            ]
        );
    };

    const getStressColor = (level: number) => {
        if (level <= 3) return '#10b981';
        if (level <= 6) return '#f59e0b';
        return '#ef4444';
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <View>
                        <ThemedText type="title">Stress Tracker</ThemedText>
                        <ThemedText style={{ color: theme.textSecondary }}>Monitor your wellness patterns</ThemedText>
                    </View>
                    <TouchableOpacity
                        style={[styles.addButton, { backgroundColor: theme.primary }]}
                        onPress={() => setShowForm(true)}
                    >
                        <Plus size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {loadingLogs ? (
                    <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
                ) : logs.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={{ fontSize: 60, marginBottom: 16 }}>📊</Text>
                        <ThemedText type="subtitle">No entries yet</ThemedText>
                        <ThemedText style={{ textAlign: 'center', color: theme.textSecondary, marginTop: 8 }}>
                            Start tracking your stress levels to see patterns over time.
                        </ThemedText>
                    </View>
                ) : (
                    <View style={styles.logsList}>
                        {logs.map((log) => (
                            <View key={log._id} style={[styles.logCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                                <View style={styles.logHeader}>
                                    <View style={styles.logMeta}>
                                        <Text style={[styles.stressBadge, { backgroundColor: getStressColor(log.stressLevel) + '20', color: getStressColor(log.stressLevel) }]}>
                                            {log.stressLevel}/10
                                        </Text>
                                        <ThemedText style={styles.logDate}>{formatDate(log.createdAt)}</ThemedText>
                                    </View>
                                    <TouchableOpacity onPress={() => handleDelete(log._id)}>
                                        <Trash2 size={18} color={theme.error} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.logMood}>
                                    <Text style={{ fontSize: 24 }}>{MOODS.find(m => m.id === log.mood)?.emoji || '😐'}</Text>
                                    <ThemedText style={styles.moodLabel}>{log.mood}</ThemedText>
                                </View>

                                {log.note && (
                                    <ThemedText style={[styles.logNote, { color: theme.textSecondary }]}>{log.note}</ThemedText>
                                )}
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* New Entry Modal */}
            <Modal visible={showForm} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <ThemedView style={[styles.modalContent, { backgroundColor: theme.background }]}>
                        <View style={styles.modalHeader}>
                            <ThemedText type="subtitle">New Entry</ThemedText>
                            <TouchableOpacity onPress={() => setShowForm(false)}>
                                <X size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView>
                            <ThemedText style={styles.label}>Stress Level ({stressLevel}/10)</ThemedText>
                            <View style={styles.stressContainer}>
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                    <TouchableOpacity
                                        key={num}
                                        style={[
                                            styles.stressLevelBtn,
                                            {
                                                backgroundColor: stressLevel === num ? getStressColor(num) : theme.backgroundSecondary,
                                                borderColor: theme.border
                                            }
                                        ]}
                                        onPress={() => setStressLevel(num)}
                                    >
                                        <Text style={{ color: stressLevel === num ? '#fff' : theme.text }}>{num}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <ThemedText style={styles.label}>Current Mood</ThemedText>
                            <View style={styles.moodGrid}>
                                {MOODS.map((m) => (
                                    <TouchableOpacity
                                        key={m.id}
                                        style={[
                                            styles.moodBtn,
                                            {
                                                backgroundColor: mood === m.id ? theme.primary + '20' : theme.backgroundSecondary,
                                                borderColor: mood === m.id ? theme.primary : theme.border
                                            }
                                        ]}
                                        onPress={() => setMood(m.id)}
                                    >
                                        <Text style={{ fontSize: 24 }}>{m.emoji}</Text>
                                        <ThemedText style={{ fontSize: 12, marginTop: 4 }}>{m.label}</ThemedText>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <ThemedText style={styles.label}>Notes (Optional)</ThemedText>
                            <View style={[styles.noteInputContainer, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                                <TextInput
                                    style={[styles.noteInput, { color: theme.text }]}
                                    placeholder="How was your day?"
                                    placeholderTextColor={theme.textSecondary}
                                    value={note}
                                    onChangeText={setNote}
                                    multiline
                                    numberOfLines={4}
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.saveButton, { backgroundColor: theme.primary }]}
                                onPress={handleSubmit}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator color="#fff" /> : <Save size={20} color="#fff" />}
                                <Text style={styles.saveButtonText}>{loading ? 'Saving...' : 'Save Entry'}</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </ThemedView>
                </View>
            </Modal>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 20,
    },
    addButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    logsList: {
        gap: 16,
    },
    logCard: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
    },
    logHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    logMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    stressBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        fontSize: 12,
        fontWeight: 'bold',
    },
    logDate: {
        fontSize: 12,
    },
    logMood: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    moodLabel: {
        fontSize: 16,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    logNote: {
        fontSize: 14,
        lineHeight: 20,
        fontStyle: 'italic',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: '90%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 12,
        marginTop: 16,
    },
    stressContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    stressLevelBtn: {
        width: 42,
        height: 42,
        borderRadius: 21,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    moodGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    moodBtn: {
        width: '22%',
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
    },
    noteInputContainer: {
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        marginTop: 8,
    },
    noteInput: {
        height: 80,
        textAlignVertical: 'top',
    },
    saveButton: {
        flexDirection: 'row',
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 32,
        marginBottom: 20,
        gap: 8,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
