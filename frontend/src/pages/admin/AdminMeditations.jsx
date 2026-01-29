import { useState, useEffect } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { FiSun, FiMoon, FiPlus, FiTrash2, FiEdit, FiStar, FiX } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

const AdminMeditations = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [meditations, setMeditations] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        duration: 10,
        audioUrl: '',
        category: 'mindfulness',
        difficulty: 'beginner',
        isFeatured: false
    })

    useEffect(() => {
        fetchMeditations()
    }, [])

    const fetchMeditations = async () => {
        setLoading(true)
        try {
            const response = await api.get('/meditation?limit=50')
            setMeditations(response.data.data || [])
        } catch (error) {
            console.error('Error fetching meditations:', error)
            setMeditations([])
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editingId) {
                await api.put(`/admin/meditation/${editingId}`, formData)
                toast.success('Meditation updated!')
            } else {
                await api.post('/admin/meditation', formData)
                toast.success('Meditation created!')
            }
            setShowModal(false)
            resetForm()
            fetchMeditations()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save meditation')
        }
    }

    const handleEdit = (meditation) => {
        setEditingId(meditation._id)
        setFormData({
            title: meditation.title || '',
            description: meditation.description || '',
            duration: meditation.duration || 10,
            audioUrl: meditation.audioUrl || '',
            category: meditation.category || 'mindfulness',
            difficulty: meditation.difficulty || 'beginner',
            isFeatured: meditation.isFeatured || false
        })
        setShowModal(true)
    }

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this meditation?')) return
        try {
            await api.delete(`/admin/meditation/${id}`)
            toast.success('Meditation deleted')
            fetchMeditations()
        } catch (error) {
            toast.error('Failed to delete meditation')
        }
    }

    const handleToggleFeatured = async (id) => {
        try {
            await api.put(`/admin/meditation/${id}/toggle-featured`)
            toast.success('Featured status updated')
            fetchMeditations()
        } catch (error) {
            toast.error('Failed to update featured status')
        }
    }

    const resetForm = () => {
        setEditingId(null)
        setFormData({
            title: '',
            description: '',
            duration: 10,
            audioUrl: '',
            category: 'mindfulness',
            difficulty: 'beginner',
            isFeatured: false
        })
    }

    const categories = [
        'breathing', 'mindfulness', 'sleep', 'anxiety', 'focus',
        'morning', 'evening', 'stress-relief', 'body-scan', 'gratitude'
    ]

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Meditation Management 🧘</h1>
                    <p className="page-subtitle">Create and manage meditation content</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                    >
                        <FiPlus />
                        <span>Add Meditation</span>
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* Meditations Table */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">All Meditations ({meditations.length})</h3>
                    </div>
                    <div className="card-body" style={{ padding: 0 }}>
                        {loading ? (
                            <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
                                <div className="loader" style={{ margin: '0 auto' }}></div>
                            </div>
                        ) : meditations.length === 0 ? (
                            <div style={{
                                padding: 'var(--spacing-2xl)',
                                textAlign: 'center',
                                color: 'var(--text-secondary)'
                            }}>
                                <p style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>🧘</p>
                                <p>No meditations yet. Create your first one!</p>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Category</th>
                                            <th>Duration</th>
                                            <th>Difficulty</th>
                                            <th>Rating</th>
                                            <th>Featured</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {meditations.map((meditation) => (
                                            <tr key={meditation._id}>
                                                <td style={{ fontWeight: '500' }}>{meditation.title}</td>
                                                <td>
                                                    <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                                                        {meditation.category}
                                                    </span>
                                                </td>
                                                <td>{meditation.duration} min</td>
                                                <td>
                                                    <span className={`badge ${meditation.difficulty === 'beginner' ? 'badge-success' :
                                                            meditation.difficulty === 'intermediate' ? 'badge-warning' : 'badge-danger'
                                                        }`}>
                                                        {meditation.difficulty}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        <FiStar style={{ color: 'var(--accent-yellow)', fill: 'currentColor' }} />
                                                        {meditation.averageRating?.toFixed(1) || 'N/A'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className={`btn btn-sm ${meditation.isFeatured ? 'btn-primary' : 'btn-secondary'}`}
                                                        onClick={() => handleToggleFeatured(meditation._id)}
                                                    >
                                                        {meditation.isFeatured ? '⭐ Featured' : 'Set Featured'}
                                                    </button>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
                                                        <button
                                                            className="btn btn-icon btn-secondary"
                                                            onClick={() => handleEdit(meditation)}
                                                            title="Edit"
                                                        >
                                                            <FiEdit />
                                                        </button>
                                                        <button
                                                            className="btn btn-icon btn-secondary"
                                                            onClick={() => handleDelete(meditation._id)}
                                                            title="Delete"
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

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                            <div className="modal-header">
                                <h3 className="modal-title">
                                    {editingId ? 'Edit Meditation' : 'Create Meditation'}
                                </h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <FiX />
                                </button>
                            </div>
                            <div className="modal-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <label className="form-label">Title</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="Meditation title"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Description</label>
                                        <textarea
                                            className="form-input form-textarea"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe this meditation..."
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2" style={{ gap: 'var(--spacing-md)' }}>
                                        <div className="form-group">
                                            <label className="form-label">Duration (minutes)</label>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={formData.duration}
                                                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                                                min="1"
                                                max="120"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Category</label>
                                            <select
                                                className="form-input form-select"
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            >
                                                {categories.map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2" style={{ gap: 'var(--spacing-md)' }}>
                                        <div className="form-group">
                                            <label className="form-label">Difficulty</label>
                                            <select
                                                className="form-input form-select"
                                                value={formData.difficulty}
                                                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                                            >
                                                <option value="beginner">Beginner</option>
                                                <option value="intermediate">Intermediate</option>
                                                <option value="advanced">Advanced</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Audio URL</label>
                                            <input
                                                type="url"
                                                className="form-input"
                                                value={formData.audioUrl}
                                                onChange={(e) => setFormData({ ...formData, audioUrl: e.target.value })}
                                                placeholder="https://..."
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                                        <input
                                            type="checkbox"
                                            id="featured"
                                            checked={formData.isFeatured}
                                            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                            style={{ width: '20px', height: '20px' }}
                                        />
                                        <label htmlFor="featured" style={{ cursor: 'pointer' }}>
                                            Mark as featured
                                        </label>
                                    </div>

                                    <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: 'var(--spacing-lg)' }}>
                                        <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn btn-primary">
                                            {editingId ? 'Update' : 'Create'} Meditation
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default AdminMeditations
