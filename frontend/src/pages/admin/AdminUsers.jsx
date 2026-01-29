import { useState, useEffect } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { FiSun, FiMoon, FiSearch, FiTrash2, FiEdit, FiUserCheck, FiUserX } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

const AdminUsers = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [roleFilter, setRoleFilter] = useState('all')

    useEffect(() => {
        fetchUsers()
    }, [roleFilter])

    const fetchUsers = async () => {
        setLoading(true)
        try {
            let url = '/admin/users?limit=50'
            if (roleFilter !== 'all') {
                url += `&role=${roleFilter}`
            }
            const response = await api.get(url)
            setUsers(response.data.data || [])
        } catch (error) {
            console.error('Error fetching users:', error)
            // Fallback data
            setUsers([
                { _id: '1', name: 'Admin User', email: 'admin@mentalhealthapp.com', role: 'admin', isActive: true, createdAt: '2024-01-01' },
                { _id: '2', name: 'John Doe', email: 'user@example.com', role: 'user', isActive: true, createdAt: '2024-01-15' },
                { _id: '3', name: 'Jane Smith', email: 'jane@example.com', role: 'user', isActive: true, createdAt: '2024-01-20' },
            ])
        } finally {
            setLoading(false)
        }
    }

    const handleToggleActive = async (id) => {
        try {
            await api.put(`/admin/users/${id}/toggle-active`)
            toast.success('User status updated')
            fetchUsers()
        } catch (error) {
            toast.error('Failed to update user status')
        }
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return

        try {
            await api.delete(`/admin/users/${id}`)
            toast.success('User deleted')
            fetchUsers()
        } catch (error) {
            toast.error('Failed to delete user')
        }
    }

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">User Management 👥</h1>
                    <p className="page-subtitle">Manage registered users and their accounts</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* Filters */}
                <div className="card" style={{ marginBottom: 'var(--spacing-xl)' }}>
                    <div className="card-body">
                        <div style={{ display: 'flex', gap: 'var(--spacing-lg)', flexWrap: 'wrap', alignItems: 'center' }}>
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
                                    placeholder="Search by name or email..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{ paddingLeft: '2.5rem' }}
                                />
                            </div>

                            {/* Role Filter */}
                            <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                                <button
                                    className={`btn ${roleFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setRoleFilter('all')}
                                >
                                    All
                                </button>
                                <button
                                    className={`btn ${roleFilter === 'user' ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setRoleFilter('user')}
                                >
                                    Users
                                </button>
                                <button
                                    className={`btn ${roleFilter === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setRoleFilter('admin')}
                                >
                                    Admins
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Users ({filteredUsers.length})</h3>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        {loading ? (
                            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
                                <div className="loader" style={{ margin: '0 auto' }}></div>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Status</th>
                                            <th>Joined</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map((user) => (
                                            <tr key={user._id}>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                                                        <div style={{
                                                            width: '40px',
                                                            height: '40px',
                                                            borderRadius: 'var(--radius-full)',
                                                            background: 'var(--gradient-primary)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: 'white',
                                                            fontWeight: '600'
                                                        }}>
                                                            {user.name?.charAt(0).toUpperCase() || 'U'}
                                                        </div>
                                                        <span style={{ fontWeight: '500' }}>{user.name}</span>
                                                    </div>
                                                </td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <span className={`badge ${user.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                        {user.isActive ? 'Active' : 'Blocked'}
                                                    </span>
                                                </td>
                                                <td>{formatDate(user.createdAt)}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                                                        <button
                                                            className="btn btn-icon btn-secondary"
                                                            onClick={() => handleToggleActive(user._id)}
                                                            title={user.isActive ? 'Block User' : 'Unblock User'}
                                                        >
                                                            {user.isActive ? <FiUserX /> : <FiUserCheck />}
                                                        </button>
                                                        <button
                                                            className="btn btn-icon btn-secondary"
                                                            onClick={() => handleDelete(user._id)}
                                                            title="Delete User"
                                                            style={{ color: 'var(--accent-red)' }}
                                                        >
                                                            <FiTrash2 />
                                                        </button>
                                                    </div>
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

export default AdminUsers
