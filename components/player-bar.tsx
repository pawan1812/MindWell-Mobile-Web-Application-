import { Colors } from '@/constants/theme';
import { usePlayer } from '@/context/PlayerContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BlurView } from 'expo-blur';
import { Music, Pause, Play } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function PlayerBar() {
    const { isPlaying, currentTrack, pauseTrack, resumeTrack, playTrack } = usePlayer();
    const colorScheme = useColorScheme() ?? 'light';
    const theme = Colors[colorScheme];

    if (!currentTrack) return null;

    return (
        <View style={styles.container}>
            <BlurView intensity={Platform.OS === 'ios' ? 80 : 100} tint={colorScheme} style={[styles.blur, { borderColor: theme.border }]}>
                <View style={styles.content}>
                    <View style={[styles.iconBox, { backgroundColor: theme.primary }]}>
                        <Music size={20} color="#fff" />
                    </View>

                    <View style={styles.textContainer}>
                        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
                            {currentTrack.title}
                        </Text>
                        <Text style={[styles.subtitle, { color: theme.textSecondary }]} numberOfLines={1}>
                            {currentTrack.category} • {currentTrack.duration} min
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.playBtn, { backgroundColor: theme.primary }]}
                        onPress={isPlaying ? pauseTrack : resumeTrack}
                    >
                        {isPlaying ? <Pause size={20} color="#fff" fill="#fff" /> : <Play size={20} color="#fff" fill="#fff" />}
                    </TouchableOpacity>
                </View>
            </BlurView>
        </View>
    );
}

import { Platform } from 'react-native';

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 10,
        paddingBottom: Platform.OS === 'ios' ? 90 : 70, // Float above tab bar
    },
    blur: {
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
        marginLeft: 12,
        marginRight: 8,
    },
    title: {
        fontSize: 15,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 12,
        marginTop: 2,
        textTransform: 'capitalize',
    },
    playBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
