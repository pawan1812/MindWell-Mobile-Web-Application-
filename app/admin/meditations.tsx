import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, Edit2, Music, Plus, Save, Star, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function MeditationManagement() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [meditations, setMeditations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        duration: '10',
        audioUrl: '',
        category: 'Morning',
        difficulty: 'beginner',
        isFeatured: false
    });

    const fetchMeditations = async () => {
        try {
            const response = await api.get('/meditation?limit=100');
            setMeditations(response.data.data || []);
        } catch (error) {
            console.error('Error fetching meditations:', error);
            Alert.alert('Error', 'Failed to fetch meditations');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchMeditations();
    }, []);

    const handleSubmit = async () => {
        if (!formData.title || !formData.audioUrl) {
            Alert.alert('Error', 'Title and Audio URL are required');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...formData,
                duration: parseInt(formData.duration)
            };

            if (editingId) {
                await api.put(`/admin/meditation/${editingId}`, payload);
            } else {
                await api.post('/admin/meditation', payload);
            }

            setShowModal(false);
            fetchMeditations();
            resetForm();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to save meditation');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (id: string, title: string) => {
        Alert.alert(
            'Delete Meditation',
            `Are you sure you want to delete "${title}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/admin/meditation/${id}`);
                            fetchMeditations();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete meditation');
                        }
                    }
                }
            ]
        );
    };

    const handleToggleFeatured = async (id: string) => {
        try {
            await api.put(`/admin/meditation/${id}/toggle-featured`);
            fetchMeditations();
        } catch (error) {
            Alert.alert('Error', 'Failed to update featured status');
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            title: '',
            description: '',
            duration: '10',
            audioUrl: '',
            category: 'Morning',
            difficulty: 'beginner',
            isFeatured: false
        });
    };

    const openEdit = (med: any) => {
        setEditingId(med._id);
        setFormData({
            title: med.title,
            description: med.description,
            duration: med.duration.toString(),
            audioUrl: med.audioUrl,
            category: med.category,
            difficulty: med.difficulty || 'beginner',
            isFeatured: med.isFeatured || false
        });
        setShowModal(true);
    };

    const renderMeditationItem = ({ item }: { item: any }) => (
        <View style={[styles.medCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
            <View style={[styles.medIcon, { backgroundColor: theme.primary + '15' }]}>
                <Music size={24} color={theme.primary} />
            </View>

            <View style={styles.medInfo}>
                <View style={styles.titleRow}>
                    <Text style={[styles.medTitle, { color: theme.text }]} numberOfLines={1}>{item.title}</Text>
                    {item.isFeatured && <Star size={14} color="#f59e0b" fill="#f59e0b" />}
                </View>
                <Text style={[styles.medSub, { color: theme.textSecondary }]}>{item.category} • {item.duration} min</Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.background }]}
                    onPress={() => handleToggleFeatured(item._id)}
                    title="Toggle Featured"
                >
                    <Star size={18} color={item.isFeatured ? "#f59e0b" : theme.textSecondary} fill={item.isFeatured ? "#f59e0b" : "transparent"} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.background }]}
                    onPress={() => openEdit(item)}
                >
                    <Edit2 size={18} color={theme.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.background }]}
                    onPress={() => handleDelete(item._id, item.title)}
                >
                    <Trash2 size={18} color="#ef4444" />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Meditation Management',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 10 }}>
                        <ChevronLeft size={24} color={theme.text} />
                    </TouchableOpacity>
                ),
                headerRight: () => (
                    <TouchableOpacity onPress={() => { resetForm(); setShowModal(true); }} style={{ marginRight: 15 }}>
                        <Plus size={24} color={theme.primary} />
                    </TouchableOpacity>
                ),
                headerStyle: { backgroundColor: theme.background },
                headerTitleStyle: { color: theme.text }
            }} />

            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={theme.primary} />
                </View>
            ) : (
                <FlatList
                    data={meditations}
                    keyExtractor={(item) => item._id}
                    renderItem={renderMeditationItem}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchMeditations(); }} tintColor={theme.primary} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Music size={48} color={theme.textSecondary} />
                            <Text style={{ color: theme.textSecondary, marginTop: 12 }}>No meditations yet</Text>
                        </View>
                    }
                />
            )}

            <Modal visible={showModal} animationType="slide" transparent>
                <ThemedView style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
                        <View style={styles.modalHeader}>
                            <ThemedText type="subtitle">{editingId ? 'Edit Meditation' : 'New Meditation'}</ThemedText>
                            <TouchableOpacity onPress={() => setShowModal(false)}>
                                <X size={24} color={theme.icon} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.form}>
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: theme.textSecondary }]}>Title</Text>
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        value={formData.title}
                                        onChangeText={(text) => setFormData({ ...formData, title: text })}
                                        placeholder="Enter Title"
                                        placeholderTextColor={theme.textSecondary + '80'}
                                    />
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: theme.textSecondary }]}>Description</Text>
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border, height: 80, textAlignVertical: 'top' }]}
                                        value={formData.description}
                                        onChangeText={(text) => setFormData({ ...formData, description: text })}
                                        placeholder="Describe the session..."
                                        placeholderTextColor={theme.textSecondary + '80'}
                                        multiline
                                    />
                                </View>

                                <View style={styles.row}>
                                    <View style={[styles.inputGroup, { flex: 1 }]}>
                                        <Text style={[styles.label, { color: theme.textSecondary }]}>Duration (min)</Text>
                                        <TextInput
                                            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                            value={formData.duration}
                                            onChangeText={(text) => setFormData({ ...formData, duration: text })}
                                            keyboardType="numeric"
                                        />
                                    </View>
                                    <View style={[styles.inputGroup, { flex: 1, marginLeft: 12 }]}>
                                        <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
                                        <View style={[styles.pickerContainer, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                                            <TextInput
                                                style={[styles.input, { borderWidth: 0 }]}
                                                value={formData.category}
                                                onChangeText={(text) => setFormData({ ...formData, category: text })}
                                                placeholder="e.g. Focus"
                                            />
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: theme.textSecondary }]}>Audio URL</Text>
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        value={formData.audioUrl}
                                        onChangeText={(text) => setFormData({ ...formData, audioUrl: text })}
                                        placeholder="https://..."
                                        placeholderTextColor={theme.textSecondary + '80'}
                                    />
                                </View>

                                <View style={styles.switchRow}>
                                    <Text style={[styles.medTitle, { color: theme.text }]}>Featured Content</Text>
                                    <Switch
                                        value={formData.isFeatured}
                                        onValueChange={(val) => setFormData({ ...formData, isFeatured: val })}
                                        trackColor={{ false: '#767577', true: theme.primary + '80' }}
                                        thumbColor={formData.isFeatured ? theme.primary : '#f4f3f4'}
                                    />
                                </View>

                                <TouchableOpacity
                                    style={[styles.saveBtn, { backgroundColor: theme.primary }]}
                                    onPress={handleSubmit}
                                    disabled={saving}
                                >
                                    {saving ? <ActivityIndicator color="#fff" /> : (
                                        <View style={styles.btnContent}>
                                            <Save size={20} color="#fff" />
                                            <Text style={styles.saveBtnText}>{editingId ? 'Update Session' : 'Create Session'}</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </ThemedView>
            </Modal>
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
    listContent: {
        padding: 16,
    },
    medCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
        marginBottom: 12,
        borderWidth: 1,
    },
    medIcon: {
        width: 50,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    medInfo: {
        flex: 1,
        marginLeft: 16,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    medTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
    medSub: {
        fontSize: 13,
        marginTop: 2,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 80,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    form: {
        gap: 16,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    input: {
        height: 52,
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
    },
    pickerContainer: {
        borderRadius: 12,
        borderWidth: 1,
        height: 52,
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    saveBtn: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    btnContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    saveBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    }
});
