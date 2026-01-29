import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { usePlayer } from '@/context/PlayerContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { Clock, Music, Pause, Play, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CATEGORIES = ['All', 'Morning', 'Breathing', 'Anxiety', 'Focus'];

export default function MeditationScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];
    const { isPlaying, currentTrack, playTrack, pauseTrack, resumeTrack } = usePlayer();

    const [meditations, setMeditations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');

    const fetchMeditations = async () => {
        try {
            const endpoint = selectedCategory === 'All'
                ? '/meditation'
                : `/meditation/category/${selectedCategory.toLowerCase()}`;
            const response = await api.get(endpoint);
            setMeditations(response.data.data || []);
        } catch (error) {
            console.error('Error fetching meditations:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeditations();
    }, [selectedCategory]);

    const handlePlayPress = async (item: any) => {
        if (currentTrack?._id === item._id) {
            if (isPlaying) {
                await pauseTrack();
            } else {
                await resumeTrack();
            }
        } else {
            await playTrack(item);
        }
    };

    const renderMeditationItem = ({ item }: { item: any }) => {
        const isCurrent = currentTrack?._id === item._id;

        return (
            <TouchableOpacity
                style={[styles.meditationCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
                onPress={() => handlePlayPress(item)}
            >
                <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.cardImage}
                >
                    <Text style={{ fontSize: 32 }}>{isCurrent && isPlaying ? '🔊' : '🧘'}</Text>
                </LinearGradient>

                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <ThemedText style={styles.cardTitle} numberOfLines={1}>{item.title}</ThemedText>
                        <View style={styles.ratingBox}>
                            <Star size={12} color="#f59e0b" fill="#f59e0b" />
                            <Text style={styles.ratingText}>{item.averageRating?.toFixed(1) || '4.5'}</Text>
                        </View>
                    </View>

                    <ThemedText style={[styles.cardDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                        {item.description}
                    </ThemedText>

                    <View style={styles.cardFooter}>
                        <View style={styles.metaItem}>
                            <Clock size={14} color={theme.textSecondary} />
                            <Text style={[styles.metaText, { color: theme.textSecondary }]}>{item.duration} min</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Music size={14} color={theme.textSecondary} />
                            <Text style={[styles.metaText, { color: theme.textSecondary, textTransform: 'capitalize' }]}>{item.category}</Text>
                        </View>

                        <TouchableOpacity
                            style={[styles.playButton, { backgroundColor: theme.primary }]}
                            onPress={() => handlePlayPress(item)}
                        >
                            {isCurrent && isPlaying ? (
                                <Pause size={16} color="#fff" fill="#fff" />
                            ) : (
                                <Play size={16} color="#fff" fill="#fff" />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <ThemedView style={styles.container}>
            <View style={styles.searchHeader}>
                <ThemedText type="title">Meditation</ThemedText>
            </View>

            <View style={styles.categoryContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.categoryBtn,
                                {
                                    backgroundColor: selectedCategory === cat ? theme.primary : theme.backgroundSecondary,
                                    borderColor: theme.border
                                }
                            ]}
                            onPress={() => setSelectedCategory(cat)}
                        >
                            <Text style={[
                                styles.categoryText,
                                { color: selectedCategory === cat ? '#fff' : theme.text }
                            ]}>{cat}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={meditations}
                    renderItem={renderMeditationItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={{ fontSize: 60 }}>🌸</Text>
                            <ThemedText type="subtitle" style={{ marginTop: 16 }}>No meditations found</ThemedText>
                            <ThemedText style={{ color: theme.textSecondary }}>Try selecting a different category</ThemedText>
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
    searchHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 20,
        marginBottom: 16,
    },
    categoryContainer: {
        marginBottom: 16,
    },
    categoryScroll: {
        paddingHorizontal: 20,
        gap: 10,
    },
    categoryBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    categoryText: {
        fontWeight: '600',
        fontSize: 14,
    },
    listContent: {
        padding: 20,
        paddingTop: 0,
        paddingBottom: 40,
    },
    meditationCard: {
        flexDirection: 'row',
        borderRadius: 20,
        marginBottom: 16,
        padding: 12,
        borderWidth: 1,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardImage: {
        width: 90,
        height: 110,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'space-between',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 8,
    },
    ratingBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#f59e0b',
    },
    cardDesc: {
        fontSize: 13,
        lineHeight: 18,
        marginVertical: 4,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 4,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 12,
    },
    playButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 'auto',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    }
});
