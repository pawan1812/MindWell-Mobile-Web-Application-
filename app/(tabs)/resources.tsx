import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { ExternalLink, Heart, Info, LifeBuoy, Phone, Shield } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ResourcesScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    const [loading, setLoading] = useState(true);
    const [resources, setResources] = useState<any>(null);

    const fetchResources = async () => {
        try {
            const [emergencyRes, professionalRes, selfCareRes] = await Promise.all([
                api.get('/resources/emergency'),
                api.get('/resources/professional'),
                api.get('/resources/self-care')
            ]);

            setResources({
                emergency: emergencyRes.data.data?.resources?.helplines || [],
                professional: professionalRes.data.data?.resources?.onlineTherapy || [],
                selfCare: selfCareRes.data.data?.tips?.daily?.[0]?.tips?.map((t: string) => ({ title: 'Self Care Tip', content: t })) || []
            });
        } catch (error) {
            console.error('Error fetching resources:', error);
            setResources({ emergency: [], professional: [], selfCare: [] });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, []);

    const handleLink = (url: string) => {
        Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
    };

    const handleCall = (number: string) => {
        Linking.openURL(`tel:${number}`).catch(err => console.error("Couldn't make call", err));
    };

    if (loading) {
        return (
            <ThemedView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.primary} />
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <ThemedText type="title" style={styles.pageTitle}>Support Resources</ThemedText>
                <ThemedText style={[styles.pageSubtitle, { color: theme.textSecondary }]}>
                    Professional help and self-care tools at your fingertips.
                </ThemedText>

                {/* Emergency Resources */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Shield size={20} color={theme.error} />
                        <ThemedText style={[styles.sectionTitle, { color: theme.error }]}>Emergency Contacts</ThemedText>
                    </View>

                    {resources?.emergency.map((item: any, index: number) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.resourceCard, { backgroundColor: theme.error + '10', borderColor: theme.error + '30' }]}
                            onPress={() => item.phone ? handleCall(item.phone) : handleLink(item.url)}
                        >
                            <View style={styles.cardInfo}>
                                <Text style={[styles.resourceName, { color: theme.error }]}>{item.name}</Text>
                                <Text style={[styles.resourceDesc, { color: theme.textSecondary }]}>{item.description}</Text>
                            </View>
                            <Phone size={20} color={theme.error} />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Professional Help */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <LifeBuoy size={20} color={theme.primary} />
                        <ThemedText style={styles.sectionTitle}>Professional Support</ThemedText>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                        {resources?.professional.map((item: any, index: number) => (
                            <TouchableOpacity
                                key={index}
                                style={[styles.profCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                                onPress={() => handleLink(item.url)}
                            >
                                <View style={[styles.iconBox, { backgroundColor: theme.primary + '15' }]}>
                                    <Heart size={24} color={theme.primary} />
                                </View>
                                <ThemedText style={styles.profName}>{item.name}</ThemedText>
                                <ThemedText style={[styles.profDesc, { color: theme.textSecondary }]} numberOfLines={3}>
                                    {item.description}
                                </ThemedText>
                                <View style={styles.cardAction}>
                                    <Text style={[styles.actionText, { color: theme.primary }]}>Visit Website</Text>
                                    <ExternalLink size={14} color={theme.primary} />
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Self Care Tips */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Info size={20} color={theme.secondary} />
                        <ThemedText style={styles.sectionTitle}>Daily Self-Care</ThemedText>
                    </View>

                    {resources?.selfCare.map((item: any, index: number) => (
                        <View key={index} style={[styles.tipCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
                            <View style={[styles.tipBullet, { backgroundColor: theme.secondary }]} />
                            <View style={{ flex: 1 }}>
                                <ThemedText style={styles.tipTitle}>{item.title}</ThemedText>
                                <ThemedText style={[styles.tipContent, { color: theme.textSecondary }]}>{item.content}</ThemedText>
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    pageTitle: {
        marginTop: 20,
    },
    pageSubtitle: {
        fontSize: 16,
        marginTop: 8,
        marginBottom: 32,
    },
    section: {
        marginBottom: 32,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    resourceCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    cardInfo: {
        flex: 1,
    },
    resourceName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    resourceDesc: {
        fontSize: 14,
    },
    horizontalScroll: {
        gap: 16,
        paddingRight: 20,
    },
    profCard: {
        width: 200,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    profName: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    profDesc: {
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 12,
    },
    cardAction: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
    },
    tipCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        gap: 12,
    },
    tipBullet: {
        width: 4,
        height: '100%',
        borderRadius: 2,
    },
    tipTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    tipContent: {
        fontSize: 14,
        lineHeight: 20,
    }
});
