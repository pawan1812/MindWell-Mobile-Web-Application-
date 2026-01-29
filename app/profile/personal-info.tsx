import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Stack, useRouter } from 'expo-router';
import { Calendar, ChevronLeft, Eye, EyeOff, Lock, Mail, MapPin, Phone, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function PersonalInfoScreen() {
    const { user, updateProfile } = useAuth();
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    // Form fields
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [dob, setDob] = useState(user?.dateOfBirth ? new Date(user.dateOfBirth) : new Date(2000, 0, 1));
    const [location, setLocation] = useState(user?.location || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSave = async () => {
        if (!name || !email) {
            Alert.alert('Error', 'Name and Email are required');
            return;
        }

        if (password && password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setLoading(true);
        const updateData: any = {
            name,
            email,
            phone,
            dateOfBirth: dob.toISOString(),
            location
        };

        if (password) {
            updateData.password = password;
        }

        const result = await updateProfile(updateData);

        setLoading(false);
        if (result.success) {
            setIsEditing(false);
            setPassword('');
            setConfirmPassword('');
        }
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-GB'); // DD/MM/YYYY
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            setDob(selectedDate);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <Stack.Screen options={{
                headerShown: true,
                title: 'Personal Information',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 10 }}>
                        <ChevronLeft size={24} color={theme.text} />
                    </TouchableOpacity>
                ),
                headerStyle: { backgroundColor: theme.background },
                headerTitleStyle: { color: theme.text }
            }} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Avatar Section */}
                    <View style={[styles.avatarSection, { backgroundColor: theme.primary + '10' }]}>
                        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                            <Text style={styles.avatarText}>{name?.charAt(0).toUpperCase() || '?'}</Text>
                        </View>
                        <ThemedText type="subtitle" style={styles.name}>{name}</ThemedText>
                        <Text style={{ color: theme.textSecondary }}>Member since 2024</Text>
                    </View>

                    <View style={styles.detailsSection}>
                        {/* Name Field */}
                        <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                            <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                <User size={20} color={theme.primary} />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Full Name</Text>
                                {isEditing ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        value={name}
                                        onChangeText={setName}
                                        placeholder="Full Name"
                                    />
                                ) : <ThemedText style={styles.value}>{name || 'Not set'}</ThemedText>}
                            </View>
                        </View>

                        {/* Email Field */}
                        <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                            <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                <Mail size={20} color={theme.primary} />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Email Address</Text>
                                {isEditing ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        value={email}
                                        onChangeText={setEmail}
                                        keyboardType="email-address"
                                    />
                                ) : <ThemedText style={styles.value}>{email || 'Not set'}</ThemedText>}
                            </View>
                        </View>

                        {/* Phone Field */}
                        <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                            <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                <Phone size={20} color={theme.primary} />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Phone Number</Text>
                                {isEditing ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        value={phone}
                                        onChangeText={setPhone}
                                        keyboardType="phone-pad"
                                    />
                                ) : <ThemedText style={styles.value}>{phone || 'Not set'}</ThemedText>}
                            </View>
                        </View>

                        {/* DOB Field with Calendar */}
                        <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                            <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                <Calendar size={20} color={theme.primary} />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Date of Birth</Text>
                                {isEditing ? (
                                    <TouchableOpacity
                                        style={[styles.input, { justifyContent: 'center', backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        onPress={() => setShowDatePicker(true)}
                                    >
                                        <Text style={{ color: theme.text }}>{formatDate(dob)}</Text>
                                    </TouchableOpacity>
                                ) : <ThemedText style={styles.value}>{formatDate(dob)}</ThemedText>}
                            </View>
                        </View>

                        {showDatePicker && (
                            <DateTimePicker
                                value={dob}
                                mode="date"
                                display="default"
                                onChange={onDateChange}
                                maximumDate={new Date()}
                            />
                        )}

                        {/* Location Field */}
                        <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                            <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                <MapPin size={20} color={theme.primary} />
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Location</Text>
                                {isEditing ? (
                                    <TextInput
                                        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                        value={location}
                                        onChangeText={setLocation}
                                    />
                                ) : <ThemedText style={styles.value}>{location || 'Not set'}</ThemedText>}
                            </View>
                        </View>

                        {/* Password Section */}
                        {isEditing && (
                            <>
                                <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                                    <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                        <Lock size={20} color={theme.primary} />
                                    </View>
                                    <View style={styles.textContainer}>
                                        <Text style={[styles.label, { color: theme.textSecondary }]}>New Password</Text>
                                        <View style={styles.inputWrapper}>
                                            <TextInput
                                                style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                                value={password}
                                                onChangeText={setPassword}
                                                secureTextEntry={!showPassword}
                                                placeholder="Leave blank to keep current"
                                            />
                                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                                {showPassword ? <EyeOff size={20} color={theme.textSecondary} /> : <Eye size={20} color={theme.textSecondary} />}
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>

                                {password.length > 0 && (
                                    <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                                        <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                            <Lock size={20} color={theme.primary} />
                                        </View>
                                        <View style={styles.textContainer}>
                                            <Text style={[styles.label, { color: theme.textSecondary }]}>Confirm Password</Text>
                                            <View style={styles.inputWrapper}>
                                                <TextInput
                                                    style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                                    value={confirmPassword}
                                                    onChangeText={setConfirmPassword}
                                                    secureTextEntry={!showConfirmPassword}
                                                    placeholder="Re-enter new password"
                                                />
                                                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                                                    {showConfirmPassword ? <EyeOff size={20} color={theme.textSecondary} /> : <Eye size={20} color={theme.textSecondary} />}
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>
                                )}
                            </>
                        )}

                        {!isEditing && (
                            <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
                                <View style={[styles.iconBox, { backgroundColor: theme.backgroundSecondary }]}>
                                    <Lock size={20} color={theme.primary} />
                                </View>
                                <View style={styles.textContainer}>
                                    <Text style={[styles.label, { color: theme.textSecondary }]}>Password</Text>
                                    <ThemedText style={styles.value}>••••••••</ThemedText>
                                </View>
                            </View>
                        )}
                    </View>

                    <View style={styles.footer}>
                        {isEditing ? (
                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    style={[styles.button, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border, borderWidth: 1 }]}
                                    onPress={() => setIsEditing(false)}
                                >
                                    <Text style={{ color: theme.text }}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, { backgroundColor: theme.primary }]}
                                    onPress={handleSave}
                                    disabled={loading}
                                >
                                    {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={{ color: '#fff', fontWeight: 'bold' }}>Save Changes</Text>}
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity
                                style={[styles.mainButton, { backgroundColor: theme.primary }]}
                                onPress={() => setIsEditing(true)}
                            >
                                <Text style={styles.mainButtonText}>Edit Information</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    avatarSection: {
        alignItems: 'center',
        paddingVertical: 32,
        marginBottom: 20,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarText: {
        fontSize: 32,
        color: '#fff',
        fontWeight: 'bold',
    },
    name: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    detailsSection: {
        paddingHorizontal: 20,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12, // Slightly tighter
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
    label: {
        fontSize: 11, // Smaller labels
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 2,
    },
    value: {
        fontSize: 16,
        fontWeight: '600',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 10,
        borderWidth: 1,
        marginTop: 4,
        minHeight: 44,
    },
    eyeIcon: {
        position: 'absolute',
        right: 12,
        top: 14,
    },
    footer: {
        padding: 20,
        marginTop: 20,
    },
    mainButton: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    mainButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        flex: 1,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
