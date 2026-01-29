import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Fingerprint, Lock, Save, Shield, Tablet, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SecurityScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    // States for toggles
    const [tfaEnabled, setTfaEnabled] = useState(false);
    const [biometricsEnabled, setBiometricsEnabled] = useState(false);
    const [isBiometricSupported, setIsBiometricSupported] = useState(false);

    // Modal states
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showSessionsModal, setShowSessionsModal] = useState(false);

    // Password form states
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkBiometrics();
        loadSettings();
    }, []);

    const checkBiometrics = async () => {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        setIsBiometricSupported(compatible);
    };

    const loadSettings = async () => {
        try {
            const tfa = await AsyncStorage.getItem('tfa_enabled');
            const bio = await AsyncStorage.getItem('bio_enabled');
            setTfaEnabled(tfa === 'true');
            setBiometricsEnabled(bio === 'true');
        } catch (e) {
            console.error('Error loading security settings', e);
        }
    };

    const handleTfaToggle = async (value: boolean) => {
        setTfaEnabled(value);
        await AsyncStorage.setItem('tfa_enabled', value.toString());
        Alert.alert(
            value ? '2FA Enabled' : '2FA Disabled',
            value ? 'Your account is now more secure.' : 'Security level reduced.'
        );
    };

    const handleBiometricsToggle = async (value: boolean) => {
        if (value) {
            const results = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Confirm identity to enable Biometrics',
            });
            if (results.success) {
                setBiometricsEnabled(true);
                await AsyncStorage.setItem('bio_enabled', 'true');
            }
        } else {
            setBiometricsEnabled(false);
            await AsyncStorage.setItem('bio_enabled', 'false');
        }
    };

    const handleChangePassword = async () => {
        if (!oldPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'New passwords do not match');
            return;
        }

        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setShowPasswordModal(false);
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            Alert.alert('Success', 'Password has been updated successfully');
        }, 1500);
    };

    const renderSecurityItem = (icon: any, title: string, subtitle: string, rightElement?: any, onPress?: () => void) => (
        <TouchableOpacity
            style={[styles.item, { borderBottomColor: theme.border }]}
            onPress={onPress}
            disabled={!onPress}
        >
            <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                {icon}
            </View>
            <View style={styles.textContainer}>
                <ThemedText style={styles.title}>{title}</ThemedText>
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
            </View>
            {rightElement || <ChevronRight size={20} color={theme.icon} />}
        </TouchableOpacity>
    );

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Security',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 10 }}>
                        <ChevronLeft size={24} color={theme.text} />
                    </TouchableOpacity>
                ),
                headerStyle: { backgroundColor: theme.background },
                headerTitleStyle: { color: theme.text }
            }} />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.section}>
                    <ThemedText style={styles.sectionLabel}>Login & Recovery</ThemedText>
                    <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                        {renderSecurityItem(
                            <Lock size={20} color="#4a90e2" />,
                            'Change Password',
                            'Keep your account secure',
                            null,
                            () => setShowPasswordModal(true)
                        )}
                        <View style={[styles.item, { borderBottomColor: theme.border }]}>
                            <View style={[styles.iconBox, { backgroundColor: theme.background }]}>
                                <Shield size={20} color="#10b981" />
                            </View>
                            <View style={styles.textContainer}>
                                <ThemedText style={styles.title}>Two-Factor Auth</ThemedText>
                                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Secure your account with 2FA</Text>
                            </View>
                            <Switch
                                value={tfaEnabled}
                                onValueChange={handleTfaToggle}
                                trackColor={{ false: '#767577', true: theme.primary + '80' }}
                                thumbColor={tfaEnabled ? theme.primary : '#f4f3f4'}
                            />
                        </View>
                    </View>
                </View>

                {isBiometricSupported && (
                    <View style={styles.section}>
                        <ThemedText style={styles.sectionLabel}>Biometrics</ThemedText>
                        <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                            <View style={[styles.item, { borderBottomColor: theme.border }]}>
                                <View style={[styles.iconBox, { backgroundColor: theme.background }]}>
                                    <Fingerprint size={20} color="#eb4d4b" />
                                </View>
                                <View style={styles.textContainer}>
                                    <ThemedText style={styles.title}>Face ID / Touch ID</ThemedText>
                                    <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Quickly sign in with biometrics</Text>
                                </View>
                                <Switch
                                    value={biometricsEnabled}
                                    onValueChange={handleBiometricsToggle}
                                    trackColor={{ false: '#767577', true: theme.primary + '80' }}
                                    thumbColor={biometricsEnabled ? theme.primary : '#f4f3f4'}
                                />
                            </View>
                        </View>
                    </View>
                )}

                <View style={styles.section}>
                    <ThemedText style={styles.sectionLabel}>Devices</ThemedText>
                    <View style={[styles.card, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                        {renderSecurityItem(
                            <Tablet size={20} color="#686de0" />,
                            'Active Sessions',
                            'Manage your logged in devices',
                            null,
                            () => setShowSessionsModal(true)
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Change Password Modal */}
            <Modal visible={showPasswordModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <ThemedView style={[styles.modalContent, { backgroundColor: theme.background }]}>
                        <View style={styles.modalHeader}>
                            <ThemedText type="subtitle">Change Password</ThemedText>
                            <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                                <X size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup}>
                            <ThemedText style={styles.label}>Old Password</ThemedText>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
                                secureTextEntry
                                value={oldPassword}
                                onChangeText={setOldPassword}
                                placeholder="Enter old password"
                                placeholderTextColor={theme.textSecondary}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <ThemedText style={styles.label}>New Password</ThemedText>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
                                secureTextEntry
                                value={newPassword}
                                onChangeText={setNewPassword}
                                placeholder="Enter new password"
                                placeholderTextColor={theme.textSecondary}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <ThemedText style={styles.label}>Confirm New Password</ThemedText>
                            <TextInput
                                style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
                                secureTextEntry
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholder="Re-enter new password"
                                placeholderTextColor={theme.textSecondary}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: theme.primary }]}
                            onPress={handleChangePassword}
                            disabled={loading}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : (
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <Save size={20} color="#fff" />
                                    <Text style={styles.saveButtonText}>Update Password</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </ThemedView>
                </View>
            </Modal>

            {/* Active Sessions Modal */}
            <Modal visible={showSessionsModal} animationType="fade" transparent>
                <View style={styles.modalOverlay}>
                    <ThemedView style={[styles.modalContent, { backgroundColor: theme.background }]}>
                        <View style={styles.modalHeader}>
                            <ThemedText type="subtitle">Active Sessions</ThemedText>
                            <TouchableOpacity onPress={() => setShowSessionsModal(false)}>
                                <X size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <View style={[styles.sessionItem, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                            <View style={styles.sessionIcon}>
                                <Tablet size={24} color={theme.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <ThemedText style={{ fontWeight: 'bold' }}>Current Device (Android v14)</ThemedText>
                                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>Last active: Just now • India</Text>
                            </View>
                            <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Active</Text>
                        </View>

                        <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 20 }}>
                            You are currently logged into one device.
                        </Text>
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
    card: {
        borderRadius: 20,
        borderWidth: 1,
        overflow: 'hidden',
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
    },
    subtitle: {
        fontSize: 13,
        marginTop: 2,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        borderRadius: 24,
        padding: 24,
        elevation: 5,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        height: 56,
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
    },
    saveButton: {
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 12,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    sessionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        gap: 16,
    },
    sessionIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    }
});
