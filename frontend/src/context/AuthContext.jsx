import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(localStorage.getItem('token'))
    const [loading, setLoading] = useState(true)

    // Check if user is logged in on mount
    useEffect(() => {
        const checkAuth = async () => {
            const savedToken = localStorage.getItem('token')
            if (savedToken) {
                try {
                    api.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`
                    const response = await api.get('/auth/me')
                    setUser(response.data.data.user)
                    setToken(savedToken)
                } catch (error) {
                    console.error('Auth check failed:', error)
                    localStorage.removeItem('token')
                    delete api.defaults.headers.common['Authorization']
                }
            }
            setLoading(false)
        }
        checkAuth()
    }, [])

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password })
            const { token: newToken, user: userData } = response.data

            localStorage.setItem('token', newToken)
            api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
            setToken(newToken)
            setUser(userData)

            toast.success('Login successful!')
            return { success: true }
        } catch (error) {
            const message = error.response?.data?.message || 'Login failed'
            toast.error(message)
            return { success: false, message }
        }
    }

    const register = async (name, email, password) => {
        try {
            const response = await api.post('/auth/register', { name, email, password })
            const { token: newToken, user: userData } = response.data

            localStorage.setItem('token', newToken)
            api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`
            setToken(newToken)
            setUser(userData)

            toast.success('Registration successful!')
            return { success: true }
        } catch (error) {
            const message = error.response?.data?.message || 'Registration failed'
            toast.error(message)
            return { success: false, message }
        }
    }

    const logout = () => {
        localStorage.removeItem('token')
        delete api.defaults.headers.common['Authorization']
        setToken(null)
        setUser(null)
        toast.success('Logged out successfully')
    }

    const updateProfile = async (data) => {
        try {
            const response = await api.put('/auth/me', data)
            setUser(response.data.data.user)
            toast.success('Profile updated!')
            return { success: true }
        } catch (error) {
            const message = error.response?.data?.message || 'Update failed'
            toast.error(message)
            return { success: false, message }
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            token,
            loading,
            login,
            register,
            logout,
            updateProfile,
            isAdmin: user?.role === 'admin'
        }}>
            {children}
        </AuthContext.Provider>
    )
}
