import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import {
    FiHome, FiActivity, FiMusic, FiHeart, FiUser,
    FiUsers, FiBarChart2, FiSettings, FiLogOut,
    FiSun, FiMoon, FiMenu, FiX
} from 'react-icons/fi'
import { useState } from 'react'

const MainLayout = ({ isAdmin = false }) => {
    const { user, logout } = useAuth()
    const { darkMode, toggleDarkMode } = useTheme()
    const navigate = useNavigate()
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const userNavItems = [
        { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
        { path: '/stress-tracker', icon: FiActivity, label: 'Stress Tracker' },
        { path: '/meditation', icon: FiMusic, label: 'Meditation' },
        { path: '/resources', icon: FiHeart, label: 'Resources' },
        { path: '/profile', icon: FiUser, label: 'Profile' },
    ]

    const adminNavItems = [
        { path: '/admin/dashboard', icon: FiHome, label: 'Dashboard' },
        { path: '/admin/users', icon: FiUsers, label: 'Users' },
        { path: '/admin/meditations', icon: FiMusic, label: 'Meditations' },
        { path: '/admin/analytics', icon: FiBarChart2, label: 'Analytics' },
    ]

    const navItems = isAdmin ? adminNavItems : userNavItems

    return (
        <div className="app-layout">
            {/* Mobile Menu Button */}
            <button
                className="btn btn-icon mobile-menu-btn"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                    position: 'fixed',
                    top: '1rem',
                    left: '1rem',
                    zIndex: 200,
                    display: 'none'
                }}
            >
                {sidebarOpen ? <FiX /> : <FiMenu />}
            </button>

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">🧠</div>
                    <span className="sidebar-title">
                        {isAdmin ? 'Admin Panel' : 'MindWell'}
                    </span>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section">
                        <span className="nav-section-title">
                            {isAdmin ? 'Admin Menu' : 'Main Menu'}
                        </span>
                        {navItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <item.icon />
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </div>

                    {isAdmin && user?.role === 'admin' && (
                        <div className="nav-section">
                            <span className="nav-section-title">User View</span>
                            <NavLink
                                to="/dashboard"
                                className="nav-link"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <FiUser />
                                <span>Switch to User</span>
                            </NavLink>
                        </div>
                    )}

                    {!isAdmin && user?.role === 'admin' && (
                        <div className="nav-section">
                            <span className="nav-section-title">Admin</span>
                            <NavLink
                                to="/admin"
                                className="nav-link"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <FiSettings />
                                <span>Admin Panel</span>
                            </NavLink>
                        </div>
                    )}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="user-details">
                            <div className="user-name">{user?.name || 'User'}</div>
                            <div className="user-role">{user?.role || 'user'}</div>
                        </div>
                        <button className="theme-toggle" onClick={toggleDarkMode}>
                            {darkMode ? <FiSun /> : <FiMoon />}
                        </button>
                    </div>
                    <button className="btn btn-secondary" style={{ width: '100%' }} onClick={handleLogout}>
                        <FiLogOut />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <Outlet />
            </main>

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        zIndex: 99,
                        display: 'none'
                    }}
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    )
}

export default MainLayout
