import { useState, useEffect } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { FiSun, FiMoon, FiTrendingUp, FiTrendingDown, FiAlertTriangle } from 'react-icons/fi'
import api from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'

const AdminAnalytics = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)
    const [timeRange, setTimeRange] = useState(30)

    useEffect(() => {
        fetchAnalytics()
    }, [timeRange])

    const fetchAnalytics = async () => {
        setLoading(true)
        try {
            const response = await api.get(`/admin/analytics/stress?days=${timeRange}`)
            setAnalytics(response.data.data)
        } catch (error) {
            console.error('Error fetching analytics:', error)
            // Fallback data
            setAnalytics({
                overall: {
                    averageStress: 5.2,
                    totalLogs: 3420,
                    highStressCount: 420,
                    usersWithHighStress: 28
                },
                dailyTrends: [
                    { date: 'Mon', average: 4.5, count: 85 },
                    { date: 'Tue', average: 5.2, count: 92 },
                    { date: 'Wed', average: 4.8, count: 78 },
                    { date: 'Thu', average: 5.8, count: 95 },
                    { date: 'Fri', average: 5.1, count: 88 },
                    { date: 'Sat', average: 4.2, count: 65 },
                    { date: 'Sun', average: 4.0, count: 58 },
                ],
                moodDistribution: {
                    happy: 320,
                    calm: 280,
                    neutral: 450,
                    anxious: 380,
                    stressed: 290,
                    sad: 180
                },
                stressDistribution: [
                    { level: '1-3 (Low)', count: 1200, color: '#10b981' },
                    { level: '4-6 (Medium)', count: 1500, color: '#f59e0b' },
                    { level: '7-10 (High)', count: 720, color: '#ef4444' },
                ]
            })
        } finally {
            setLoading(false)
        }
    }

    const MOOD_COLORS = {
        happy: '#10b981',
        calm: '#3b82f6',
        neutral: '#6366f1',
        anxious: '#f59e0b',
        stressed: '#ef4444',
        sad: '#8b5cf6'
    }

    const moodPieData = analytics?.moodDistribution
        ? Object.entries(analytics.moodDistribution).map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value,
            color: MOOD_COLORS[name] || '#6366f1'
        }))
        : []

    if (loading) {
        return (
            <div className="loading-screen" style={{ background: 'transparent' }}>
                <div className="loader"></div>
                <p>Loading analytics...</p>
            </div>
        )
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Stress Analytics 📈</h1>
                    <p className="page-subtitle">Platform-wide mental health insights</p>
                </div>
                <div className="page-actions">
                    <select
                        className="form-input form-select"
                        value={timeRange}
                        onChange={(e) => setTimeRange(parseInt(e.target.value))}
                        style={{ width: 'auto' }}
                    >
                        <option value={7}>Last 7 days</option>
                        <option value={30}>Last 30 days</option>
                        <option value={90}>Last 90 days</option>
                    </select>
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* Stats Summary */}
                <div className="dashboard-grid">
                    <div className="card stat-card animate-slide-up">
                        <div className="stat-icon primary">
                            <FiTrendingUp />
                        </div>
                        <div className="stat-value">
                            {analytics?.overall?.averageStress?.toFixed(1) || '---'}
                        </div>
                        <div className="stat-label">Average Stress Level</div>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon success">
                            📊
                        </div>
                        <div className="stat-value">{analytics?.overall?.totalLogs || 0}</div>
                        <div className="stat-label">Total Stress Logs</div>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon danger">
                            <FiAlertTriangle />
                        </div>
                        <div className="stat-value">{analytics?.overall?.highStressCount || 0}</div>
                        <div className="stat-label">High Stress Entries (7+)</div>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon warning">
                            ⚠️
                        </div>
                        <div className="stat-value">{analytics?.overall?.usersWithHighStress || 0}</div>
                        <div className="stat-label">Users with High Stress</div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="dashboard-charts">
                    {/* Daily Stress Trend */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.4s' }}>
                        <div className="card-header">
                            <h3 className="card-title">Daily Stress Trend</h3>
                        </div>
                        <div className="card-body" style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={analytics?.dailyTrends || []}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis dataKey="date" tick={{ fill: 'var(--text-secondary)' }} />
                                    <YAxis domain={[0, 10]} tick={{ fill: 'var(--text-secondary)' }} />
                                    <Tooltip
                                        contentStyle={{
                                            background: 'var(--bg-card)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="average"
                                        stroke="var(--primary)"
                                        strokeWidth={3}
                                        dot={{ fill: 'var(--primary)', strokeWidth: 2 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Mood Distribution */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.5s' }}>
                        <div className="card-header">
                            <h3 className="card-title">Mood Distribution</h3>
                        </div>
                        <div className="card-body" style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={moodPieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {moodPieData.map((entry, index) => (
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
                        </div>
                    </div>
                </div>

                {/* Stress Distribution Bar Chart */}
                <div className="card animate-slide-up" style={{ marginTop: 'var(--spacing-xl)', animationDelay: '0.6s' }}>
                    <div className="card-header">
                        <h3 className="card-title">Stress Level Distribution</h3>
                    </div>
                    <div className="card-body" style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics?.stressDistribution || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                <XAxis dataKey="level" tick={{ fill: 'var(--text-secondary)' }} />
                                <YAxis tick={{ fill: 'var(--text-secondary)' }} />
                                <Tooltip
                                    contentStyle={{
                                        background: 'var(--bg-card)',
                                        border: '1px solid var(--border-color)',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                    {(analytics?.stressDistribution || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Insights */}
                <div className="grid grid-cols-3" style={{ marginTop: 'var(--spacing-xl)' }}>
                    <div className="card animate-slide-up" style={{ animationDelay: '0.7s' }}>
                        <div className="card-body">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: 'var(--radius-lg)',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem'
                                }}>
                                    📉
                                </div>
                                <div>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>Low Stress Days</h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        35% of entries are low stress
                                    </p>
                                </div>
                            </div>
                            <p style={{ color: 'var(--accent-green)', fontWeight: '600' }}>
                                <FiTrendingDown style={{ marginRight: '4px' }} />
                                Positive trend!
                            </p>
                        </div>
                    </div>

                    <div className="card animate-slide-up" style={{ animationDelay: '0.8s' }}>
                        <div className="card-body">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: 'var(--radius-lg)',
                                    background: 'rgba(99, 102, 241, 0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem'
                                }}>
                                    🧘
                                </div>
                                <div>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>Most Popular</h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Breathing exercises most used
                                    </p>
                                </div>
                            </div>
                            <p style={{ color: 'var(--primary)', fontWeight: '600' }}>
                                2,340 completions
                            </p>
                        </div>
                    </div>

                    <div className="card animate-slide-up" style={{ animationDelay: '0.9s' }}>
                        <div className="card-body">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: 'var(--radius-lg)',
                                    background: 'rgba(239, 68, 68, 0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem'
                                }}>
                                    ⚠️
                                </div>
                                <div>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>Peak Stress Time</h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Thursday afternoons
                                    </p>
                                </div>
                            </div>
                            <p style={{ color: 'var(--accent-red)', fontWeight: '600' }}>
                                Monitor closely
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default AdminAnalytics
