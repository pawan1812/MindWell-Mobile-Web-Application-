import { useState, useEffect } from 'react'
import { useTheme } from '../context/ThemeContext'
import { FiPlus, FiSun, FiMoon, FiTrash2, FiEdit, FiSave } from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'

const MOODS = [
    { id: 'happy', emoji: '😊', label: 'Happy' },
    { id: 'calm', emoji: '😌', label: 'Calm' },
    { id: 'neutral', emoji: '😐', label: 'Neutral' },
    { id: 'anxious', emoji: '😰', label: 'Anxious' },
    { id: 'stressed', emoji: '😤', label: 'Stressed' },
    { id: 'sad', emoji: '😢', label: 'Sad' },
    { id: 'tired', emoji: '😴', label: 'Tired' },
    { id: 'hopeful', emoji: '🌟', label: 'Hopeful' },
]

const StressTracker = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [stressLevel, setStressLevel] = useState(5)
    const [mood, setMood] = useState('')
    const [note, setNote] = useState('')
    const [loading, setLoading] = useState(false)
    const [logs, setLogs] = useState([])
    const [loadingLogs, setLoadingLogs] = useState(true)
    const [showForm, setShowForm] = useState(false)

    useEffect(() => {
        fetchLogs()
    }, [])

    const fetchLogs = async () => {
        try {
            const response = await api.get('/stress/my?limit=10')
            setLogs(response.data.data || [])
        } catch (error) {
            console.error('Error fetching logs:', error)
        } finally {
            setLoadingLogs(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!mood) {
            toast.error('Please select a mood')
            return
        }

        setLoading(true)
        try {
            await api.post('/stress', {
                stressLevel,
                mood,
                note
            })
            toast.success('Stress log created!')
            setStressLevel(5)
            setMood('')
            setNote('')
            setShowForm(false)
            fetchLogs()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create log')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this entry?')) return

        try {
            await api.delete(`/stress/${id}`)
            toast.success('Entry deleted')
            fetchLogs()
        } catch (error) {
            toast.error('Failed to delete entry')
        }
    }

    const getStressLevelClass = (level) => {
        if (level <= 3) return 'low'
        if (level <= 6) return 'medium'
        return 'high'
    }

    const getStressColor = (level) => {
        if (level <= 3) return '#10b981'
        if (level <= 6) return '#f59e0b'
        return '#ef4444'
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Stress Tracker 📊</h1>
                    <p className="page-subtitle">Monitor your stress levels and mood patterns</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        <FiPlus />
                        <span>New Entry</span>
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* New Entry Form */}
                {showForm && (
                    <div className="card animate-slide-up" style={{ marginBottom: 'var(--spacing-xl)' }}>
                        <div className="card-header">
                            <h3 className="card-title">How are you feeling today?</h3>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                {/* Stress Level */}
                                <div className="form-group">
                                    <label className="form-label">Stress Level (1-10)</label>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--spacing-md)',
                                        marginBottom: 'var(--spacing-md)'
                                    }}>
                                        <span style={{ color: 'var(--accent-green)', fontWeight: 'bold' }}>Low</span>
                                        <input
                                            type="range"
                                            min="1"
                                            max="10"
                                            value={stressLevel}
                                            onChange={(e) => setStressLevel(parseInt(e.target.value))}
                                            style={{
                                                flex: 1,
                                                accentColor: getStressColor(stressLevel)
                                            }}
                                        />
                                        <span style={{ color: 'var(--accent-red)', fontWeight: 'bold' }}>High</span>
                                    </div>
                                    <div style={{
                                        textAlign: 'center',
                                        fontSize: 'var(--font-size-3xl)',
                                        fontWeight: 'bold',
                                        color: getStressColor(stressLevel)
                                    }}>
                                        {stressLevel}
                                    </div>
                                </div>

                                {/* Mood Selector */}
                                <div className="form-group">
                                    <label className="form-label">How's your mood?</label>
                                    <div className="mood-selector">
                                        {MOODS.map((m) => (
                                            <button
                                                key={m.id}
                                                type="button"
                                                className={`mood-btn ${mood === m.id ? 'selected' : ''}`}
                                                onClick={() => setMood(m.id)}
                                            >
                                                <span className="mood-emoji">{m.emoji}</span>
                                                <span className="mood-label">{m.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Note */}
                                <div className="form-group">
                                    <label className="form-label">Notes (optional)</label>
                                    <textarea
                                        className="form-input form-textarea"
                                        placeholder="What's on your mind? Any triggers or thoughts..."
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                    />
                                </div>

                                {/* Submit */}
                                <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={loading}
                                    >
                                        <FiSave />
                                        <span>{loading ? 'Saving...' : 'Save Entry'}</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Stress History */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Recent Entries</h3>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        {loadingLogs ? (
                            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
                                <div className="loader" style={{ margin: '0 auto' }}></div>
                            </div>
                        ) : logs.length === 0 ? (
                            <div style={{
                                padding: 'var(--spacing-2xl)',
                                textAlign: 'center',
                                color: 'var(--text-secondary)'
                            }}>
                                <p style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>📝</p>
                                <p>No entries yet. Start tracking your stress!</p>
                                <button
                                    className="btn btn-primary"
                                    style={{ marginTop: 'var(--spacing-lg)' }}
                                    onClick={() => setShowForm(true)}
                                >
                                    <FiPlus /> Create First Entry
                                </button>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Stress</th>
                                            <th>Mood</th>
                                            <th>Note</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.map((log) => (
                                            <tr key={log._id}>
                                                <td>{formatDate(log.createdAt || log.date)}</td>
                                                <td>
                                                    <span
                                                        className="badge"
                                                        style={{
                                                            background: `${getStressColor(log.stressLevel)}20`,
                                                            color: getStressColor(log.stressLevel)
                                                        }}
                                                    >
                                                        {log.stressLevel}/10
                                                    </span>
                                                </td>
                                                <td>
                                                    <span style={{ fontSize: '1.5rem' }}>
                                                        {MOODS.find(m => m.id === log.mood)?.emoji || '😐'}
                                                    </span>
                                                    <span style={{ marginLeft: 'var(--spacing-sm)', textTransform: 'capitalize' }}>
                                                        {log.mood}
                                                    </span>
                                                </td>
                                                <td style={{ maxWidth: '300px' }}>
                                                    {log.note || '-'}
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn btn-icon btn-secondary"
                                                        onClick={() => handleDelete(log._id)}
                                                        title="Delete"
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}

export default StressTracker
