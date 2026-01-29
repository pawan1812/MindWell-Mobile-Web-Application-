import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { FiActivity, FiMusic, FiTrendingUp, FiCalendar, FiSmile, FiSun, FiMoon } from 'react-icons/fi'
import { useTheme } from '../context/ThemeContext'
import api from '../services/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const Dashboard = () => {
    const { user } = useAuth()
    const { darkMode, toggleDarkMode } = useTheme()
    const [stats, setStats] = useState(null)
    const [trends, setTrends] = useState([])
    const [recentMeditations, setRecentMeditations] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        try {
            const [statsRes, trendsRes, meditationsRes] = await Promise.all([
                api.get('/stress/stats?days=30'),
                api.get('/stress/trends?days=7'),
                api.get('/meditation/featured?limit=4')
            ])

            setStats(statsRes.data.data)
            setTrends(trendsRes.data.data?.trends || [])
            setRecentMeditations(meditationsRes.data.data || [])
        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const getGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Good Morning'
        if (hour < 17) return 'Good Afternoon'
        return 'Good Evening'
    }

    const getStressColor = (level) => {
        if (level <= 3) return '#10b981'
        if (level <= 6) return '#f59e0b'
        return '#ef4444'
    }

    const MOOD_COLORS = {
        happy: '#10b981',
        calm: '#3b82f6',
        neutral: '#6366f1',
        anxious: '#f59e0b',
        sad: '#8b5cf6',
        stressed: '#ef4444'
    }

    const moodData = stats?.statistics?.moodDistribution
        ? Object.entries(stats.statistics.moodDistribution).map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value,
            color: MOOD_COLORS[name] || '#6366f1'
        }))
        : []

    if (loading) {
        return (
            <div className="loading-screen" style={{ background: 'transparent' }}>
                <div className="loader"></div>
                <p>Loading dashboard...</p>
            </div>
        )
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">{getGreeting()}, {user?.name?.split(' ')[0]}! 👋</h1>
                    <p className="page-subtitle">Here's an overview of your mental wellness journey</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* Stats Grid */}
                <div className="dashboard-grid">
                    <div className="card stat-card animate-slide-up">
                        <div className="stat-icon primary">
                            <FiActivity />
                        </div>
                        <div className="stat-value">
                            {stats?.statistics?.averageStress?.toFixed(1) || '---'}
                        </div>
                        <div className="stat-label">Average Stress Level</div>
                        <span className={`stat-change ${stats?.statistics?.averageStress <= 5 ? 'positive' : 'negative'}`}>
                            {stats?.statistics?.averageStress <= 5 ? '↓ Low' : '↑ High'}
                        </span>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon success">
                            <FiCalendar />
                        </div>
                        <div className="stat-value">
                            {stats?.statistics?.totalEntries || 0}
                        </div>
                        <div className="stat-label">Total Check-ins</div>
                        <span className="stat-change positive">Last 30 days</span>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon warning">
                            <FiSmile />
                        </div>
                        <div className="stat-value">
                            {stats?.statistics?.moodDistribution?.calm || 0}
                        </div>
                        <div className="stat-label">Calm Days</div>
                        <span className="stat-change positive">Keep it up!</span>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon danger">
                            <FiMusic />
                        </div>
                        <div className="stat-value">
                            {recentMeditations.length || 12}
                        </div>
                        <div className="stat-label">Meditations Available</div>
                        <span className="stat-change positive">New content</span>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="dashboard-charts">
                    {/* Stress Trend Chart */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.4s' }}>
                        <div className="card-header">
                            <h3 className="card-title">
                                <FiTrendingUp style={{ marginRight: '0.5rem' }} />
                                Stress Trends (Last 7 Days)
                            </h3>
                        </div>
                        <div className="card-body" style={{ height: 300 }}>
                            {trends.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={trends}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                        <XAxis
                                            dataKey="date"
                                            tick={{ fill: 'var(--text-secondary)' }}
                                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short' })}
                                        />
                                        <YAxis
                                            domain={[0, 10]}
                                            tick={{ fill: 'var(--text-secondary)' }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                background: 'var(--bg-card)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '8px'
                                            }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="averageStress"
                                            stroke="var(--primary)"
                                            strokeWidth={3}
                                            dot={{ fill: 'var(--primary)', strokeWidth: 2 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <FiActivity style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
                                        <p>No stress data yet. Start tracking!</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mood Distribution */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.5s' }}>
                        <div className="card-header">
                            <h3 className="card-title">
                                <FiSmile style={{ marginRight: '0.5rem' }} />
                                Mood Distribution
                            </h3>
                        </div>
                        <div className="card-body" style={{ height: 300 }}>
                            {moodData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={moodData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {moodData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                background: 'var(--bg-card)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '8px'
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <FiSmile style={{ fontSize: '3rem', marginBottom: '1rem', opacity: 0.5 }} />
                                        <p>Track your mood to see distribution</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Featured Meditations */}
                <div className="card animate-slide-up" style={{ marginTop: 'var(--spacing-lg)', animationDelay: '0.6s' }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiMusic style={{ marginRight: '0.5rem' }} />
                            Featured Meditations
                        </h3>
                    </div>
                    <div className="card-body">
                        <div className="grid grid-cols-4">
                            {(recentMeditations.length > 0 ? recentMeditations : [
                                { title: 'Morning Mindfulness', duration: 10, category: 'morning', averageRating: 4.8 },
                                { title: 'Stress Relief', duration: 5, category: 'breathing', averageRating: 4.9 },
                                { title: 'Sleep Well', duration: 20, category: 'sleep', averageRating: 4.7 },
                                { title: '2-Minute Calm', duration: 2, category: 'quick', averageRating: 4.9 }
                            ]).map((meditation, index) => (
                                <div key={index} className="card meditation-card">
                                    <div
                                        className="meditation-image"
                                        style={{
                                            background: `linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '2rem'
                                        }}
                                    >
                                        🧘
                                    </div>
                                    <div className="meditation-content">
                                        <h4 className="meditation-title">{meditation.title}</h4>
                                        <div className="meditation-meta">
                                            <span>{meditation.duration} min</span>
                                            <span className="meditation-rating">
                                                ⭐ {meditation.averageRating?.toFixed(1) || '4.5'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Dashboard
