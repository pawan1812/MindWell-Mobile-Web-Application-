import { useState, useEffect } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { FiUsers, FiActivity, FiMusic, FiTrendingUp, FiSun, FiMoon, FiAlertCircle } from 'react-icons/fi'
import api from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts'

const AdminDashboard = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboard()
    }, [])

    const fetchDashboard = async () => {
        try {
            const response = await api.get('/admin/dashboard')
            setDashboard(response.data.data)
        } catch (error) {
            console.error('Error fetching dashboard:', error)
            // Fallback data
            setDashboard({
                users: { total: 150, active: 142, newToday: 5 },
                stressLogs: { total: 3420, today: 87 },
                meditations: { total: 24, active: 22 },
                recentActivity: { users: [], stressLogs: [] }
            })
        } finally {
            setLoading(false)
        }
    }

    const mockChartData = [
        { name: 'Mon', users: 12, logs: 45 },
        { name: 'Tue', users: 15, logs: 52 },
        { name: 'Wed', users: 8, logs: 38 },
        { name: 'Thu', users: 18, logs: 65 },
        { name: 'Fri', users: 14, logs: 48 },
        { name: 'Sat', users: 22, logs: 72 },
        { name: 'Sun', users: 19, logs: 58 },
    ]

    if (loading) {
        return (
            <div className="loading-screen" style={{ background: 'transparent' }}>
                <div className="loader"></div>
                <p>Loading admin dashboard...</p>
            </div>
        )
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Admin Dashboard 📊</h1>
                    <p className="page-subtitle">Overview of platform activity and metrics</p>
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
                            <FiUsers />
                        </div>
                        <div className="stat-value">{dashboard?.users?.total || 0}</div>
                        <div className="stat-label">Total Users</div>
                        <span className="stat-change positive">
                            +{dashboard?.users?.newToday || 0} today
                        </span>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="stat-icon success">
                            <FiActivity />
                        </div>
                        <div className="stat-value">{dashboard?.stressLogs?.total || 0}</div>
                        <div className="stat-label">Total Stress Logs</div>
                        <span className="stat-change positive">
                            +{dashboard?.stressLogs?.today || 0} today
                        </span>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="stat-icon warning">
                            <FiMusic />
                        </div>
                        <div className="stat-value">{dashboard?.meditations?.total || 0}</div>
                        <div className="stat-label">Meditation Sessions</div>
                        <span className="stat-change positive">
                            {dashboard?.meditations?.active || 0} active
                        </span>
                    </div>

                    <div className="card stat-card animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <div className="stat-icon danger">
                            <FiAlertCircle />
                        </div>
                        <div className="stat-value">
                            {Math.round((dashboard?.users?.active / dashboard?.users?.total) * 100) || 0}%
                        </div>
                        <div className="stat-label">Active Users</div>
                        <span className="stat-change positive">
                            {dashboard?.users?.active || 0} active
                        </span>
                    </div>
                </div>

                {/* Charts */}
                <div className="dashboard-charts">
                    {/* User Activity Chart */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.4s' }}>
                        <div className="card-header">
                            <h3 className="card-title">
                                <FiTrendingUp style={{ marginRight: '0.5rem' }} />
                                Weekly Activity
                            </h3>
                        </div>
                        <div className="card-body" style={{ height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={mockChartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)' }} />
                                    <YAxis tick={{ fill: 'var(--text-secondary)' }} />
                                    <Tooltip
                                        contentStyle={{
                                            background: 'var(--bg-card)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '8px'
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="logs"
                                        stackId="1"
                                        stroke="var(--primary)"
                                        fill="var(--primary)"
                                        fillOpacity={0.3}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="users"
                                        stackId="2"
                                        stroke="var(--secondary)"
                                        fill="var(--secondary)"
                                        fillOpacity={0.3}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.5s' }}>
                        <div className="card-header">
                            <h3 className="card-title">Quick Stats</h3>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: 'var(--spacing-md)',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-lg)'
                                }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>New Users Today</span>
                                    <strong style={{ color: 'var(--primary)' }}>{dashboard?.users?.newToday || 0}</strong>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: 'var(--spacing-md)',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-lg)'
                                }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Logs Today</span>
                                    <strong style={{ color: 'var(--accent-green)' }}>{dashboard?.stressLogs?.today || 0}</strong>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: 'var(--spacing-md)',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-lg)'
                                }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Active Meditations</span>
                                    <strong style={{ color: 'var(--accent-yellow)' }}>{dashboard?.meditations?.active || 0}</strong>
                                </div>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: 'var(--spacing-md)',
                                    background: 'var(--bg-secondary)',
                                    borderRadius: 'var(--radius-lg)'
                                }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Avg. Stress Level</span>
                                    <strong style={{ color: 'var(--accent-red)' }}>5.2</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="card animate-slide-up" style={{ marginTop: 'var(--spacing-xl)', animationDelay: '0.6s' }}>
                    <div className="card-header">
                        <h3 className="card-title">Recent System Activity</h3>
                    </div>
                    <div className="card-body">
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Event</th>
                                        <th>User</th>
                                        <th>Details</th>
                                        <th>Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><span className="badge badge-success">New User</span></td>
                                        <td>john@example.com</td>
                                        <td>Registered successfully</td>
                                        <td>2 min ago</td>
                                    </tr>
                                    <tr>
                                        <td><span className="badge badge-primary">Stress Log</span></td>
                                        <td>jane@example.com</td>
                                        <td>Logged stress level: 7</td>
                                        <td>5 min ago</td>
                                    </tr>
                                    <tr>
                                        <td><span className="badge badge-warning">Meditation</span></td>
                                        <td>user@example.com</td>
                                        <td>Completed "Morning Mindfulness"</td>
                                        <td>12 min ago</td>
                                    </tr>
                                    <tr>
                                        <td><span className="badge badge-danger">High Stress</span></td>
                                        <td>mary@example.com</td>
                                        <td>Logged stress level: 9</td>
                                        <td>15 min ago</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default AdminDashboard
