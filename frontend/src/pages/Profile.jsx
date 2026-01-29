import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { FiSun, FiMoon, FiSave, FiLock, FiUser, FiMail, FiBell } from 'react-icons/fi'
import api from '../services/api'
import toast from 'react-hot-toast'

const Profile = () => {
    const { user, updateProfile } = useAuth()
    const { darkMode, toggleDarkMode } = useTheme()
    const [name, setName] = useState(user?.name || '')
    const [email, setEmail] = useState(user?.email || '')
    const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true)
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [passwordLoading, setPasswordLoading] = useState(false)

    const handleProfileUpdate = async (e) => {
        e.preventDefault()
        setLoading(true)

        const result = await updateProfile({
            name,
            preferences: {
                notifications,
                darkMode
            }
        })

        setLoading(false)
    }

    const handlePasswordChange = async (e) => {
        e.preventDefault()

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match')
            return
        }

        if (newPassword.length < 8) {
            toast.error('Password must be at least 8 characters')
            return
        }

        setPasswordLoading(true)

        try {
            await api.put('/auth/password', {
                currentPassword,
                newPassword
            })
            toast.success('Password updated successfully!')
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update password')
        } finally {
            setPasswordLoading(false)
        }
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Profile Settings ⚙️</h1>
                    <p className="page-subtitle">Manage your account and preferences</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                </div>
            </header>

            <div className="page-content">
                <div className="grid grid-cols-2">
                    {/* Profile Info */}
                    <div className="card animate-slide-up">
                        <div className="card-header">
                            <h3 className="card-title">
                                <FiUser style={{ marginRight: 'var(--spacing-sm)' }} />
                                Profile Information
                            </h3>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleProfileUpdate}>
                                {/* Avatar */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--spacing-lg)',
                                    marginBottom: 'var(--spacing-xl)'
                                }}>
                                    <div style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: 'var(--radius-full)',
                                        background: 'var(--gradient-primary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '2rem',
                                        fontWeight: '700'
                                    }}>
                                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                            {user?.name}
                                        </h4>
                                        <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                                            {user?.role}
                                        </span>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your full name"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Email Address</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={email}
                                        disabled
                                        style={{ opacity: 0.7, cursor: 'not-allowed' }}
                                    />
                                    <span className="form-hint">Email cannot be changed</span>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    <FiSave />
                                    <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Preferences */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="card-header">
                            <h3 className="card-title">
                                <FiBell style={{ marginRight: 'var(--spacing-sm)' }} />
                                Preferences
                            </h3>
                        </div>
                        <div className="card-body">
                            {/* Dark Mode Toggle */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: 'var(--spacing-md)',
                                background: 'var(--bg-secondary)',
                                borderRadius: 'var(--radius-lg)',
                                marginBottom: 'var(--spacing-md)'
                            }}>
                                <div>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                        {darkMode ? <FiMoon style={{ marginRight: '8px' }} /> : <FiSun style={{ marginRight: '8px' }} />}
                                        Dark Mode
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Toggle between light and dark themes
                                    </p>
                                </div>
                                <button
                                    className={`btn ${darkMode ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={toggleDarkMode}
                                >
                                    {darkMode ? 'On' : 'Off'}
                                </button>
                            </div>

                            {/* Notifications Toggle */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: 'var(--spacing-md)',
                                background: 'var(--bg-secondary)',
                                borderRadius: 'var(--radius-lg)'
                            }}>
                                <div>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                        <FiBell style={{ marginRight: '8px' }} />
                                        Notifications
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Receive reminders and updates
                                    </p>
                                </div>
                                <button
                                    className={`btn ${notifications ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setNotifications(!notifications)}
                                >
                                    {notifications ? 'On' : 'Off'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Change Password */}
                    <div className="card animate-slide-up" style={{ animationDelay: '0.2s', gridColumn: 'span 2' }}>
                        <div className="card-header">
                            <h3 className="card-title">
                                <FiLock style={{ marginRight: 'var(--spacing-sm)' }} />
                                Change Password
                            </h3>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handlePasswordChange}>
                                <div className="grid grid-cols-3">
                                    <div className="form-group">
                                        <label className="form-label">Current Password</label>
                                        <input
                                            type="password"
                                            className="form-input"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            placeholder="Enter current password"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">New Password</label>
                                        <input
                                            type="password"
                                            className="form-input"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Enter new password"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Confirm New Password</label>
                                        <input
                                            type="password"
                                            className="form-input"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Confirm new password"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                                >
                                    <FiLock />
                                    <span>{passwordLoading ? 'Updating...' : 'Update Password'}</span>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Profile
