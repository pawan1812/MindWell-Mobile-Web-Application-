import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, Search, Trash2, UserCheck, UserMinus, UserX } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function UserManagement() {
    const { user: currentUser } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    const fetchUsers = async () => {
        try {
            let url = '/admin/users?limit=100';
            if (roleFilter !== 'all') {
                url += `&role=${roleFilter}`;
            }
            const response = await api.get(url);
            setUsers(response.data.data || []);
        } catch (error) {
            console.error('Error fetching users:', error);
            Alert.alert('Error', 'Failed to fetch users');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [roleFilter]);

    const handleToggleActive = async (id: string, currentStatus: boolean) => {
        try {
            await api.put(`/admin/users/${id}/toggle-active`);
            fetchUsers();
        } catch (error) {
            Alert.alert('Error', 'Failed to update user status');
        }
    };

    const handleDeleteUser = (id: string, name: string) => {
        if (id === currentUser?._id) {
            Alert.alert('Error', 'You cannot delete your own admin account');
            return;
        }

        Alert.alert(
            'Delete User',
            `Are you sure you want to delete ${name}? This action cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/admin/users/${id}`);
                            fetchUsers();
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete user');
                        }
                    }
                }
            ]
        );
    };

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderUserItem = ({ item }: { item: any }) => (
        <View style={[styles.userCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
            <View style={[styles.avatar, { backgroundColor: item.role === 'admin' ? '#f59e0b' : theme.primary }]}>
                <Text style={styles.avatarText}>{item.name?.charAt(0).toUpperCase()}</Text>
            </View>

            <View style={styles.userInfo}>
                <View style={styles.nameRow}>
                    <Text style={[styles.userName, { color: theme.text }]}>{item.name}</Text>
                    <View style={[styles.badge, { backgroundColor: item.role === 'admin' ? '#f59e0b20' : theme.primary + '20' }]}>
                        <Text style={[styles.badgeText, { color: item.role === 'admin' ? '#f59e0b' : theme.primary }]}>
                            {item.role.toUpperCase()}
                        </Text>
                    </View>
                </View>
                <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{item.email}</Text>

                <View style={styles.statusRow}>
                    <View style={[styles.statusIndicator, { backgroundColor: item.isActive ? '#10b981' : '#ef4444' }]} />
                    <Text style={{ color: item.isActive ? '#10b981' : '#ef4444', fontSize: 12, fontWeight: 'bold' }}>
                        {item.isActive ? 'ACTIVE' : 'BLOCKED'}
                    </Text>
                </View>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.background }]}
                    onPress={() => handleToggleActive(item._id, item.isActive)}
                >
                    {item.isActive ? <UserX size={18} color="#ef4444" /> : <UserCheck size={18} color="#10b981" />}
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.background }]}
                    onPress={() => handleDeleteUser(item._id, item.name)}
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
                title: 'User Management',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 10 }}>
                        <ChevronLeft size={24} color={theme.text} />
                    </TouchableOpacity>
                ),
                headerStyle: { backgroundColor: theme.background },
                headerTitleStyle: { color: theme.text }
            }} />

            <View style={styles.searchBarContainer}>
                <View style={[styles.searchBar, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                    <Search size={20} color={theme.textSecondary} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.text }]}
                        placeholder="Search users..."
                        placeholderTextColor={theme.textSecondary + '80'}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            <View style={styles.filterContainer}>
                {['all', 'user', 'admin'].map(role => (
                    <TouchableOpacity
                        key={role}
                        style={[
                            styles.filterBtn,
                            { backgroundColor: theme.backgroundSecondary, borderColor: theme.border },
                            roleFilter === role && { backgroundColor: theme.primary, borderColor: theme.primary }
                        ]}
                        onPress={() => setRoleFilter(role)}
                    >
                        <Text style={[
                            styles.filterText,
                            { color: theme.textSecondary },
                            roleFilter === role && { color: '#fff' }
                        ]}>
                            {role.toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={theme.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredUsers}
                    keyExtractor={(item) => item._id}
                    renderItem={renderUserItem}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchUsers(); }} tintColor={theme.primary} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <UserMinus size={48} color={theme.textSecondary} />
                            <Text style={{ color: theme.textSecondary, marginTop: 12 }}>No users found</Text>
                        </View>
                    }
                />
            )}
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
    searchBarContainer: {
        padding: 16,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 8,
    },
    filterBtn: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
    },
    filterText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 16,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 20,
        marginBottom: 12,
        borderWidth: 1,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    userInfo: {
        flex: 1,
        marginLeft: 16,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    userName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    userEmail: {
        fontSize: 13,
        marginTop: 2,
    },
    badge: {
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 6,
    },
    statusIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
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
    }
});
