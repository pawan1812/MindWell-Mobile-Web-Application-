import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import api from '@/services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Activity, Brain, Heart, Pause, Play, Sparkles, TrendingUp } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user } = useAuth();
  const { isPlaying, currentTrack, playTrack, pauseTrack, resumeTrack } = usePlayer();
  const colorScheme = useColorScheme() ?? 'light';
  const theme = Colors[colorScheme];
  const router = useRouter();

  const [stats, setStats] = useState<any>(null);
  const [featuredMeditation, setFeaturedMeditation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [statsRes, meditationRes] = await Promise.all([
        api.get('/stress/stats'),
        api.get('/meditation/featured')
      ]);
      setStats(statsRes.data.data);
      setFeaturedMeditation(meditationRes.data.data.meditations?.[0]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  const [playLoading, setPlayLoading] = useState(false);

  const handleFeaturedPlay = async () => {
    if (!featuredMeditation) return;

    setPlayLoading(true);
    try {
      if (currentTrack?._id === featuredMeditation._id) {
        if (isPlaying) {
          await pauseTrack();
        } else {
          await resumeTrack();
        }
      } else {
        await playTrack(featuredMeditation);
      }
    } catch (error) {
      console.error('Playback error:', error);
    } finally {
      setPlayLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading && !refreshing) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  const isCurrentPlaying = currentTrack?._id === featuredMeditation?._id && isPlaying;

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
      >
        {/* Welcome Section */}
        <View style={styles.header}>
          <View>
            <ThemedText style={styles.greeting}>{getGreeting()},</ThemedText>
            <ThemedText type="title" style={styles.userName}>{user?.name?.split(' ')[0]}! 👋</ThemedText>
          </View>
          <TouchableOpacity
            style={[styles.avatarSmall, { backgroundColor: theme.primary }]}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Text style={styles.avatarTextSmall}>{user?.name?.charAt(0).toUpperCase()}</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Progress Card */}
        <TouchableOpacity onPress={() => router.push('/(tabs)/stress-tracker')}>
          <LinearGradient
            colors={[theme.primary, theme.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.progressCard, { shadowColor: theme.primary }]}
          >
            <View>
              <Text style={styles.progressTitle}>Your Wellness Journey</Text>
              <Text style={styles.progressSubtitle}>Check your mood trends and patterns</Text>
            </View>
            <Sparkles color="#fff" size={32} />
          </LinearGradient>
        </TouchableOpacity>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
            onPress={() => router.push('/(tabs)/stress-tracker')}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#4a90e220' }]}>
              <Activity size={20} color="#4a90e2" />
            </View>
            <ThemedText style={styles.statValue}>{stats?.averageStress?.toFixed(1) || '5.2'}</ThemedText>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Avg Stress</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
            onPress={() => router.push('/(tabs)/stress-tracker')}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#34c75920' }]}>
              <TrendingUp size={20} color="#34c759" />
            </View>
            <ThemedText style={styles.statValue}>{stats?.checkIns || '14'}</ThemedText>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Check-ins</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
            onPress={() => router.push('/(tabs)/meditation')}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#f59e0b20' }]}>
              <Brain size={20} color="#f59e0b" />
            </View>
            <ThemedText style={styles.statValue}>{stats?.meditations || '8'}</ThemedText>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Meditations</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.statCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}
            onPress={() => router.push('/(tabs)/resources')}
          >
            <View style={[styles.statIconBox, { backgroundColor: '#ff453a20' }]}>
              <Heart size={20} color="#ff453a" />
            </View>
            <ThemedText style={styles.statValue}>12+</ThemedText>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Resources</Text>
          </TouchableOpacity>
        </View>

        {/* Featured Meditation */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Featured Practice</ThemedText>
            <TouchableOpacity onPress={() => router.push('/(tabs)/meditation')}>
              <Text style={{ color: theme.primary, fontWeight: '600' }}>See all</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.featuredCard, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
            <LinearGradient
              colors={['#8E2DE2', '#4A00E0']}
              style={styles.featuredImage}
            >
              <Brain color="#fff" size={32} />
            </LinearGradient>
            <View style={styles.featuredContent}>
              <ThemedText style={styles.featuredTitle}>{featuredMeditation?.title || 'Morning Mindfulness'}</ThemedText>
              <Text style={[styles.featuredTime, { color: theme.textSecondary }]}>{featuredMeditation?.duration || 10} min • Beginner</Text>
              <TouchableOpacity
                style={[styles.playBtnSmall, { backgroundColor: theme.primary }]}
                onPress={handleFeaturedPlay}
                disabled={playLoading}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: 80, justifyContent: 'center' }}>
                  {playLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      {isCurrentPlaying ? <Pause size={12} color="#fff" fill="#fff" /> : <Play size={12} color="#fff" fill="#fff" />}
                      <Text style={styles.playBtnText}>{isCurrentPlaying ? 'Pause' : 'Start Now'}</Text>
                    </>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={[styles.section, { marginBottom: 30 }]}>
          <ThemedText type="subtitle" style={{ marginBottom: 16 }}>Quick Actions</ThemedText>
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#4a90e215' }]}
              onPress={() => router.push('/(tabs)/stress-tracker')}
            >
              <Activity color="#4a90e2" size={24} />
              <Text style={[styles.actionText, { color: '#4a90e2' }]}>Log Stress</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#34c75915' }]}
              onPress={() => router.push('/(tabs)/meditation')}
            >
              <Brain color="#34c759" size={24} />
              <Text style={[styles.actionText, { color: '#34c759' }]}>Meditate</Text>
            </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    opacity: 0.8,
  },
  userName: {
    fontSize: 28,
  },
  avatarSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTextSmall: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressCard: {
    padding: 24,
    borderRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  progressTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  progressSubtitle: {
    color: '#ffffffcc',
    fontSize: 14,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    width: (width - 56) / 2,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  featuredCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  featuredImage: {
    width: 100,
    height: 100,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  featuredTime: {
    fontSize: 14,
    marginBottom: 12,
  },
  playBtnSmall: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  playBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
});
