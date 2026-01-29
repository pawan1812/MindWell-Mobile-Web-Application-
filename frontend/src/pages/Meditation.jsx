import { useState, useEffect, useRef } from 'react'
import { useTheme } from '../context/ThemeContext'
import { FiSun, FiMoon, FiSearch, FiPlay, FiPause, FiClock, FiStar, FiVolume2, FiVolumeX, FiX, FiSkipBack, FiSkipForward } from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'

const CATEGORIES = [
    { id: 'all', name: 'All', icon: '🎯' },
    { id: 'breathing', name: 'Breathing', icon: '💨' },
    { id: 'mindfulness', name: 'Mindfulness', icon: '🧘' },
    { id: 'sleep', name: 'Sleep', icon: '😴' },
    { id: 'anxiety', name: 'Anxiety', icon: '😌' },
    { id: 'focus', name: 'Focus', icon: '🎯' },
    { id: 'morning', name: 'Morning', icon: '🌅' },
    { id: 'evening', name: 'Evening', icon: '🌙' },
    { id: 'stress-relief', name: 'Stress Relief', icon: '🌿' },
    { id: 'gratitude', name: 'Gratitude', icon: '🙏' },
]

const Meditation = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [meditations, setMeditations] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedMeditation, setSelectedMeditation] = useState(null)

    // Audio Player States
    const [isPlaying, setIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [volume, setVolume] = useState(0.7)
    const [isMuted, setIsMuted] = useState(false)
    const [isSessionActive, setIsSessionActive] = useState(false)
    const [audioError, setAudioError] = useState(null)
    const [audioLoading, setAudioLoading] = useState(false)

    const audioRef = useRef(null)

    useEffect(() => {
        fetchMeditations()
    }, [selectedCategory])

    // Cleanup audio on unmount
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause()
                audioRef.current.src = ''
            }
        }
    }, [])

    const fetchMeditations = async () => {
        setLoading(true)
        try {
            let url = '/meditation?limit=50'
            if (selectedCategory !== 'all') {
                url += `&category=${selectedCategory}`
            }
            const response = await api.get(url)
            setMeditations(response.data.data || [])
        } catch (error) {
            console.error('Error fetching meditations:', error)
            // Fallback data with real audio URLs
            setMeditations([
                { _id: '1', title: 'Morning Calm Awakening', duration: 10, category: 'morning', difficulty: 'beginner', averageRating: 4.8, description: 'Start your day with peaceful ambient sounds', audioUrl: 'https://cdn.freesound.org/previews/789/789318_16936704-hq.mp3' },
                { _id: '2', title: 'Deep Breathing Exercise', duration: 5, category: 'breathing', difficulty: 'beginner', averageRating: 4.9, description: 'Learn the 4-7-8 breathing technique', audioUrl: 'https://cdn.freesound.org/previews/843/843386_1648170-hq.mp3' },
                { _id: '3', title: 'Peaceful Sleep Journey', duration: 20, category: 'sleep', difficulty: 'beginner', averageRating: 4.7, description: 'Drift into deep, restorative sleep', audioUrl: 'https://cdn.freesound.org/previews/842/842655_1648170-hq.mp3' },
                { _id: '4', title: 'Anxiety Relief', duration: 12, category: 'anxiety', difficulty: 'beginner', averageRating: 4.8, description: 'Calm your anxious thoughts', audioUrl: 'https://cdn.freesound.org/previews/789/789318_16936704-hq.mp3' },
                { _id: '5', title: 'Ocean Waves Relaxation', duration: 20, category: 'mindfulness', difficulty: 'beginner', averageRating: 4.9, description: 'Let the rhythmic sound of ocean waves wash away worries', audioUrl: 'https://cdn.freesound.org/previews/843/843386_1648170-hq.mp3' },
                { _id: '6', title: 'Nature Sounds', duration: 15, category: 'stress-relief', difficulty: 'beginner', averageRating: 4.9, description: 'Immerse yourself in healing sounds of nature', audioUrl: 'https://cdn.freesound.org/previews/842/842999_1648170-hq.mp3' },
            ])
        } finally {
            setLoading(false)
        }
    }

    const startSession = (meditation) => {
        setAudioError(null)
        setAudioLoading(true)
        setIsSessionActive(true)
        setCurrentTime(0)
        setDuration(0)

        // Check if audio URL exists
        if (!meditation.audioUrl) {
            setAudioError('No audio URL available for this meditation.')
            setAudioLoading(false)
            return
        }

        // Create new audio element
        if (audioRef.current) {
            audioRef.current.pause()
        }

        const audio = new Audio(meditation.audioUrl)
        audioRef.current = audio

        audio.volume = isMuted ? 0 : volume

        // Audio event handlers
        audio.addEventListener('loadedmetadata', () => {
            setDuration(audio.duration)
            setAudioLoading(false)
        })

        audio.addEventListener('timeupdate', () => {
            setCurrentTime(audio.currentTime)
        })

        audio.addEventListener('ended', () => {
            handleComplete(meditation._id)
        })

        audio.addEventListener('error', (e) => {
            console.error('Audio error:', e)
            setAudioError('Failed to load audio. Please check if the URL is valid.')
            setAudioLoading(false)
            setIsPlaying(false)
        })

        audio.addEventListener('canplay', () => {
            setAudioLoading(false)
            audio.play()
                .then(() => setIsPlaying(true))
                .catch(err => {
                    console.error('Playback error:', err)
                    setAudioError('Failed to play audio. Try clicking play again.')
                })
        })
    }

    const togglePlayPause = () => {
        if (!audioRef.current) return

        if (isPlaying) {
            audioRef.current.pause()
            setIsPlaying(false)
        } else {
            audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(err => {
                    console.error('Play error:', err)
                    setAudioError('Failed to play audio.')
                })
        }
    }

    const handleSeek = (e) => {
        if (!audioRef.current) return
        const seekTime = parseFloat(e.target.value)
        audioRef.current.currentTime = seekTime
        setCurrentTime(seekTime)
    }

    const handleVolumeChange = (e) => {
        const newVolume = parseFloat(e.target.value)
        setVolume(newVolume)
        if (audioRef.current) {
            audioRef.current.volume = newVolume
        }
        if (newVolume === 0) {
            setIsMuted(true)
        } else {
            setIsMuted(false)
        }
    }

    const toggleMute = () => {
        if (audioRef.current) {
            if (isMuted) {
                audioRef.current.volume = volume
                setIsMuted(false)
            } else {
                audioRef.current.volume = 0
                setIsMuted(true)
            }
        }
    }

    const skipTime = (seconds) => {
        if (!audioRef.current) return
        const newTime = Math.max(0, Math.min(duration, currentTime + seconds))
        audioRef.current.currentTime = newTime
        setCurrentTime(newTime)
    }

    const closeSession = () => {
        if (audioRef.current) {
            audioRef.current.pause()
            audioRef.current.src = ''
        }
        setIsSessionActive(false)
        setIsPlaying(false)
        setCurrentTime(0)
        setDuration(0)
        setAudioError(null)
    }

    const handleComplete = async (id) => {
        try {
            await api.post(`/meditation/${id}/complete`)
            toast.success('Meditation completed! Great job! 🎉', {
                duration: 4000,
                icon: '🧘'
            })
        } catch (error) {
            toast.success('Well done completing your meditation! 🎉')
        }
        closeSession()
        setSelectedMeditation(null)
    }

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return '0:00'
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const filteredMeditations = meditations.filter(m =>
        m.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'beginner': return '#10b981'
            case 'intermediate': return '#f59e0b'
            case 'advanced': return '#ef4444'
            default: return '#6366f1'
        }
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Meditation 🧘</h1>
                    <p className="page-subtitle">Find peace and calm with guided meditations</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* Search and Filters */}
                <div className="card" style={{ marginBottom: 'var(--spacing-xl)' }}>
                    <div className="card-body">
                        <div style={{ display: 'flex', gap: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
                            {/* Search */}
                            <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                                <FiSearch style={{
                                    position: 'absolute',
                                    left: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    color: 'var(--text-tertiary)'
                                }} />
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Search meditations..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ paddingLeft: '2.5rem' }}
                                />
                            </div>
                        </div>

                        {/* Categories */}
                        <div style={{
                            display: 'flex',
                            gap: 'var(--spacing-sm)',
                            flexWrap: 'wrap',
                            marginTop: 'var(--spacing-lg)'
                        }}>
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat.id}
                                    className={`btn ${selectedCategory === cat.id ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setSelectedCategory(cat.id)}
                                >
                                    <span>{cat.icon}</span>
                                    <span>{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Meditations Grid */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                        <div className="loader" style={{ margin: '0 auto' }}></div>
                        <p style={{ marginTop: 'var(--spacing-md)', color: 'var(--text-secondary)' }}>
                            Loading meditations...
                        </p>
                    </div>
                ) : filteredMeditations.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: 'var(--spacing-2xl)',
                        color: 'var(--text-secondary)'
                    }}>
                        <p style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>🔍</p>
                        <p>No meditations found. Try a different search or category.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-3">
                        {filteredMeditations.map((meditation) => (
                            <div
                                key={meditation._id}
                                className="card meditation-card animate-slide-up"
                                onClick={() => setSelectedMeditation(meditation)}
                            >
                                <div
                                    className="meditation-image"
                                    style={{
                                        background: 'var(--gradient-primary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '3rem'
                                    }}
                                >
                                    {CATEGORIES.find(c => c.id === meditation.category)?.icon || '🧘'}
                                </div>
                                {meditation.isFeatured && (
                                    <span className="meditation-badge">Featured</span>
                                )}
                                <div className="meditation-content">
                                    <h4 className="meditation-title">{meditation.title}</h4>
                                    <p style={{
                                        fontSize: 'var(--font-size-sm)',
                                        color: 'var(--text-secondary)',
                                        marginBottom: 'var(--spacing-sm)',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden'
                                    }}>
                                        {meditation.description}
                                    </p>
                                    <div className="meditation-meta">
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <FiClock /> {meditation.duration} min
                                        </span>
                                        <span
                                            className="badge"
                                            style={{
                                                background: `${getDifficultyColor(meditation.difficulty)}20`,
                                                color: getDifficultyColor(meditation.difficulty)
                                            }}
                                        >
                                            {meditation.difficulty}
                                        </span>
                                        <span className="meditation-rating">
                                            <FiStar style={{ fill: 'currentColor' }} />
                                            {meditation.averageRating?.toFixed(1) || '4.5'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Meditation Modal with Audio Player */}
                {selectedMeditation && (
                    <div className="modal-overlay" onClick={() => { closeSession(); setSelectedMeditation(null); }}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">{selectedMeditation.title}</h3>
                                <button className="modal-close" onClick={() => { closeSession(); setSelectedMeditation(null); }}>
                                    <FiX />
                                </button>
                            </div>
                            <div className="modal-body">
                                {/* Visual Display */}
                                <div style={{
                                    background: 'var(--gradient-primary)',
                                    borderRadius: 'var(--radius-lg)',
                                    padding: 'var(--spacing-2xl)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: 'var(--spacing-lg)',
                                    position: 'relative',
                                    overflow: 'hidden'
                                }}>
                                    {/* Animated Background */}
                                    {isPlaying && (
                                        <div style={{
                                            position: 'absolute',
                                            width: '200%',
                                            height: '200%',
                                            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
                                            animation: 'pulse 2s ease-in-out infinite'
                                        }} />
                                    )}

                                    <span style={{
                                        fontSize: '5rem',
                                        position: 'relative',
                                        animation: isPlaying ? 'float 3s ease-in-out infinite' : 'none'
                                    }}>
                                        {CATEGORIES.find(c => c.id === selectedMeditation.category)?.icon || '🧘'}
                                    </span>
                                    <p style={{
                                        color: 'white',
                                        marginTop: 'var(--spacing-md)',
                                        fontWeight: '600',
                                        position: 'relative'
                                    }}>
                                        {isSessionActive ? (isPlaying ? 'Playing...' : 'Paused') : `${selectedMeditation.duration} minute session`}
                                    </p>
                                </div>

                                {/* Audio Player Controls */}
                                {isSessionActive && (
                                    <div style={{
                                        background: 'var(--bg-secondary)',
                                        borderRadius: 'var(--radius-lg)',
                                        padding: 'var(--spacing-lg)',
                                        marginBottom: 'var(--spacing-lg)'
                                    }}>
                                        {audioLoading && (
                                            <div style={{ textAlign: 'center', padding: 'var(--spacing-md)' }}>
                                                <div className="loader" style={{ margin: '0 auto', width: '30px', height: '30px' }}></div>
                                                <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--spacing-sm)', fontSize: 'var(--font-size-sm)' }}>
                                                    Loading audio...
                                                </p>
                                            </div>
                                        )}

                                        {audioError && (
                                            <div style={{
                                                background: 'rgba(239, 68, 68, 0.1)',
                                                border: '1px solid var(--accent-red)',
                                                borderRadius: 'var(--radius-md)',
                                                padding: 'var(--spacing-md)',
                                                marginBottom: 'var(--spacing-md)',
                                                color: 'var(--accent-red)',
                                                fontSize: 'var(--font-size-sm)'
                                            }}>
                                                ⚠️ {audioError}
                                            </div>
                                        )}

                                        {!audioLoading && (
                                            <>
                                                {/* Progress Bar */}
                                                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max={duration || 100}
                                                        value={currentTime}
                                                        onChange={handleSeek}
                                                        style={{
                                                            width: '100%',
                                                            height: '8px',
                                                            borderRadius: '4px',
                                                            background: `linear-gradient(to right, var(--primary) ${(currentTime / duration) * 100}%, var(--border-color) ${(currentTime / duration) * 100}%)`,
                                                            cursor: 'pointer',
                                                            appearance: 'none',
                                                            outline: 'none'
                                                        }}
                                                    />
                                                    <div style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        fontSize: 'var(--font-size-xs)',
                                                        color: 'var(--text-secondary)',
                                                        marginTop: 'var(--spacing-xs)'
                                                    }}>
                                                        <span>{formatTime(currentTime)}</span>
                                                        <span>{formatTime(duration)}</span>
                                                    </div>
                                                </div>

                                                {/* Playback Controls */}
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 'var(--spacing-md)'
                                                }}>
                                                    <button
                                                        className="btn btn-icon btn-secondary"
                                                        onClick={() => skipTime(-10)}
                                                        title="Rewind 10s"
                                                    >
                                                        <FiSkipBack />
                                                    </button>

                                                    <button
                                                        className="btn btn-primary"
                                                        onClick={togglePlayPause}
                                                        style={{
                                                            width: '60px',
                                                            height: '60px',
                                                            borderRadius: 'var(--radius-full)',
                                                            fontSize: '1.5rem'
                                                        }}
                                                    >
                                                        {isPlaying ? <FiPause /> : <FiPlay />}
                                                    </button>

                                                    <button
                                                        className="btn btn-icon btn-secondary"
                                                        onClick={() => skipTime(10)}
                                                        title="Forward 10s"
                                                    >
                                                        <FiSkipForward />
                                                    </button>
                                                </div>

                                                {/* Volume Control */}
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 'var(--spacing-sm)',
                                                    marginTop: 'var(--spacing-lg)'
                                                }}>
                                                    <button
                                                        className="btn btn-icon btn-secondary"
                                                        onClick={toggleMute}
                                                        style={{ padding: '0.5rem' }}
                                                    >
                                                        {isMuted ? <FiVolumeX /> : <FiVolume2 />}
                                                    </button>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="1"
                                                        step="0.05"
                                                        value={isMuted ? 0 : volume}
                                                        onChange={handleVolumeChange}
                                                        style={{
                                                            flex: 1,
                                                            height: '6px',
                                                            borderRadius: '3px',
                                                            cursor: 'pointer'
                                                        }}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Description */}
                                {!isSessionActive && (
                                    <>
                                        <p style={{
                                            color: 'var(--text-secondary)',
                                            marginBottom: 'var(--spacing-lg)'
                                        }}>
                                            {selectedMeditation.description}
                                        </p>

                                        <div style={{
                                            display: 'flex',
                                            gap: 'var(--spacing-md)',
                                            marginBottom: 'var(--spacing-lg)',
                                            flexWrap: 'wrap'
                                        }}>
                                            <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                                                {selectedMeditation.category}
                                            </span>
                                            <span
                                                className="badge"
                                                style={{
                                                    background: `${getDifficultyColor(selectedMeditation.difficulty)}20`,
                                                    color: getDifficultyColor(selectedMeditation.difficulty)
                                                }}
                                            >
                                                {selectedMeditation.difficulty}
                                            </span>
                                            <span className="badge" style={{
                                                background: selectedMeditation.audioUrl ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: selectedMeditation.audioUrl ? '#10b981' : '#ef4444'
                                            }}>
                                                {selectedMeditation.audioUrl ? '🎵 Audio Available' : '⚠️ No Audio'}
                                            </span>
                                        </div>

                                        {selectedMeditation.instructor?.name && (
                                            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                                                <strong>Instructor:</strong> {selectedMeditation.instructor.name}
                                            </p>
                                        )}

                                        {selectedMeditation.audioUrl && (
                                            <p style={{
                                                fontSize: 'var(--font-size-xs)',
                                                color: 'var(--text-tertiary)',
                                                marginTop: 'var(--spacing-sm)',
                                                wordBreak: 'break-all'
                                            }}>
                                                <strong>Audio:</strong> {selectedMeditation.audioUrl}
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>
                            <div className="modal-footer">
                                {isSessionActive ? (
                                    <>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={closeSession}
                                        >
                                            Stop Session
                                        </button>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => handleComplete(selectedMeditation._id)}
                                        >
                                            ✓ Complete Early
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setSelectedMeditation(null)}
                                        >
                                            Close
                                        </button>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => startSession(selectedMeditation)}
                                            disabled={!selectedMeditation.audioUrl}
                                        >
                                            <FiPlay /> Start Session
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 0.5; }
                    50% { transform: scale(1.1); opacity: 0.3; }
                }
                input[type="range"]::-webkit-slider-thumb {
                    appearance: none;
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: var(--primary);
                    cursor: pointer;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                }
                input[type="range"]::-moz-range-thumb {
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: var(--primary);
                    cursor: pointer;
                    border: none;
                }
                /* Hide scrollbar for Chrome, Safari and Opera */
                .modal-body::-webkit-scrollbar {
                    display: none;
                }
                /* Hide scrollbar for IE, Edge and Firefox */
                .modal-body {
                    -ms-overflow-style: none;  /* IE and Edge */
                    scrollbar-width: none;  /* Firefox */
                }
                .modal {
                    max-height: 90vh;
                    display: flex;
                    flex-direction: column;
                }
                .modal-body {
                    flex: 1;
                    overflow-y: auto;
                }
            `}</style>
        </>
    )
}

export default Meditation
