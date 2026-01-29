import { useState, useEffect } from 'react'
import { useTheme } from '../context/ThemeContext'
import { FiSun, FiMoon, FiPhone, FiGlobe, FiHeart, FiBookOpen, FiShield, FiExternalLink } from 'react-icons/fi'
import api from '../services/api'

const Resources = () => {
    const { darkMode, toggleDarkMode } = useTheme()
    const [resources, setResources] = useState(null)
    const [selfCare, setSelfCare] = useState(null)
    const [loading, setLoading] = useState(true)

    // Default helplines data
    const defaultHelplines = [
        { name: 'National Suicide Prevention Lifeline', number: '988', available: '24/7, Free, Confidential', website: 'https://988lifeline.org' },
        { name: 'Crisis Text Line', number: 'Text HOME to 741741', available: '24/7, Free', website: 'https://www.crisistextline.org' },
        { name: 'SAMHSA Helpline', number: '1-800-662-4357', available: '24/7, Free, Confidential', website: 'https://www.samhsa.gov' },
        { name: 'NAMI Helpline', number: '1-800-950-6264', available: 'Mon-Fri, 10am-10pm ET', website: 'https://www.nami.org/help' },
        { name: 'Veterans Crisis Line', number: '1-800-273-8255 (Press 1)', available: '24/7', website: 'https://www.veteranscrisisline.net' }
    ]

    // Default self-care tips
    const defaultTips = [
        { title: 'Practice Deep Breathing', description: 'Take 5 deep breaths when feeling stressed. Try the 4-7-8 technique.', icon: '💆' },
        { title: 'Stay Hydrated', description: 'Drink at least 8 glasses of water daily for better mood and energy.', icon: '💧' },
        { title: 'Get Enough Sleep', description: 'Aim for 7-9 hours of quality sleep. Create a bedtime routine.', icon: '😴' },
        { title: 'Exercise Regularly', description: 'Move your body for at least 30 minutes. Even a short walk helps!', icon: '🏃' },
        { title: 'Connect with Others', description: 'Reach out to friends and family. Social support is powerful.', icon: '👥' },
        { title: 'Practice Gratitude', description: 'Write down 3 things you\'re grateful for each day.', icon: '🙏' },
        { title: 'Limit Screen Time', description: 'Take regular breaks from screens. Try the 20-20-20 rule.', icon: '📱' },
        { title: 'Spend Time in Nature', description: 'Get outside for fresh air and sunlight when possible.', icon: '🌳' },
        { title: 'Practice Mindfulness', description: 'Take a few minutes each day to be present in the moment.', icon: '🧘' }
    ]

    useEffect(() => {
        fetchResources()
    }, [])

    const fetchResources = async () => {
        setLoading(true)
        try {
            const [emergencyRes, selfCareRes] = await Promise.all([
                api.get('/resources/emergency'),
                api.get('/resources/self-care')
            ])

            // Handle the API response structure correctly
            const emergencyData = emergencyRes.data.data
            const selfCareData = selfCareRes.data.data

            // Extract helplines from the correct path
            const helplines = emergencyData?.resources?.helplines || defaultHelplines
            setResources({ helplines })

            // Extract tips - handle different response structures
            let tips = defaultTips
            if (selfCareData?.tips?.daily) {
                // If tips come as categorized daily tips
                tips = selfCareData.tips.daily.flatMap(category =>
                    category.tips.map((tip, idx) => ({
                        title: tip,
                        description: '',
                        icon: ['💆', '💧', '😴', '🏃', '👥', '🙏', '📱', '🌳', '🧘'][idx % 9]
                    }))
                ).slice(0, 9)
            }
            setSelfCare({ tips })

        } catch (error) {
            console.error('Error fetching resources:', error)
            // Use default data on error
            setResources({ helplines: defaultHelplines })
            setSelfCare({ tips: defaultTips })
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <>
                <header className="page-header">
                    <div>
                        <h1 className="page-title">Resources 💝</h1>
                        <p className="page-subtitle">Loading resources...</p>
                    </div>
                </header>
                <div className="page-content">
                    <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                        <div className="loader" style={{ margin: '0 auto' }}></div>
                    </div>
                </div>
            </>
        )
    }

    return (
        <>
            <header className="page-header">
                <div>
                    <h1 className="page-title">Resources 💝</h1>
                    <p className="page-subtitle">Emergency contacts and self-care resources</p>
                </div>
                <div className="page-actions">
                    <button className="theme-toggle" onClick={toggleDarkMode}>
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>
                </div>
            </header>

            <div className="page-content">
                {/* Emergency Banner */}
                <div className="emergency-banner animate-slide-up">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', flexWrap: 'wrap' }}>
                        <FiShield style={{ fontSize: '2.5rem', flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                            <h2 className="emergency-title">If you're in immediate danger, call emergency services</h2>
                            <p className="emergency-number">📞 911</p>
                            <p style={{ fontSize: 'var(--font-size-sm)', opacity: 0.9, marginTop: 'var(--spacing-sm)' }}>
                                Available 24/7 • Free • Confidential
                            </p>
                        </div>
                    </div>
                </div>

                {/* Crisis Helplines */}
                <div className="card animate-slide-up" style={{ animationDelay: '0.1s', marginBottom: 'var(--spacing-xl)' }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiPhone style={{ marginRight: 'var(--spacing-sm)' }} />
                            Crisis Helplines
                        </h3>
                    </div>
                    <div className="card-body">
                        <div className="grid grid-cols-3">
                            {(resources?.helplines || defaultHelplines).map((helpline, index) => (
                                <div
                                    key={index}
                                    style={{
                                        padding: 'var(--spacing-lg)',
                                        background: 'var(--bg-secondary)',
                                        borderRadius: 'var(--radius-lg)',
                                        border: '1px solid var(--border-color)',
                                        transition: 'all var(--transition-fast)'
                                    }}
                                >
                                    <h4 style={{
                                        color: 'var(--text-primary)',
                                        marginBottom: 'var(--spacing-sm)',
                                        fontWeight: '600',
                                        fontSize: 'var(--font-size-base)'
                                    }}>
                                        {helpline.name}
                                    </h4>
                                    <p style={{
                                        fontSize: 'var(--font-size-lg)',
                                        fontWeight: '700',
                                        color: 'var(--primary)',
                                        marginBottom: 'var(--spacing-sm)'
                                    }}>
                                        {helpline.number}
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                                        <span className="badge badge-success">{helpline.available}</span>
                                        {helpline.website && (
                                            <a
                                                href={helpline.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    color: 'var(--primary)',
                                                    fontSize: 'var(--font-size-xs)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}
                                            >
                                                <FiExternalLink /> Website
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Self-Care Tips */}
                <div className="card animate-slide-up" style={{ animationDelay: '0.2s', marginBottom: 'var(--spacing-xl)' }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiHeart style={{ marginRight: 'var(--spacing-sm)' }} />
                            Daily Self-Care Tips
                        </h3>
                    </div>
                    <div className="card-body">
                        <div className="grid grid-cols-3">
                            {(selfCare?.tips || defaultTips).map((tip, index) => (
                                <div
                                    key={index}
                                    className="card"
                                    style={{
                                        padding: 'var(--spacing-lg)',
                                        transition: 'all var(--transition-fast)',
                                        cursor: 'default'
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '56px',
                                            height: '56px',
                                            borderRadius: 'var(--radius-lg)',
                                            background: `hsl(${index * 40}, 70%, 90%)`,
                                            color: `hsl(${index * 40}, 70%, 40%)`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.5rem',
                                            marginBottom: 'var(--spacing-md)'
                                        }}
                                    >
                                        {tip.icon || ['💆', '💧', '😴', '🏃', '👥', '🙏', '📱', '🌳', '🧘'][index % 9]}
                                    </div>
                                    <h4 style={{
                                        color: 'var(--text-primary)',
                                        fontWeight: '600',
                                        marginBottom: 'var(--spacing-sm)',
                                        fontSize: 'var(--font-size-base)'
                                    }}>
                                        {tip.title}
                                    </h4>
                                    <p style={{
                                        color: 'var(--text-secondary)',
                                        fontSize: 'var(--font-size-sm)',
                                        lineHeight: 1.5
                                    }}>
                                        {tip.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Professional Help */}
                <div className="card animate-slide-up" style={{ animationDelay: '0.3s' }}>
                    <div className="card-header">
                        <h3 className="card-title">
                            <FiBookOpen style={{ marginRight: 'var(--spacing-sm)' }} />
                            Professional Resources
                        </h3>
                    </div>
                    <div className="card-body">
                        <div className="grid grid-cols-2">
                            <a
                                href="https://www.psychologytoday.com/us/therapists"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--spacing-lg)',
                                    padding: 'var(--spacing-lg)',
                                    transition: 'all var(--transition-fast)',
                                    textDecoration: 'none'
                                }}
                            >
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    background: 'var(--primary-bg)',
                                    borderRadius: 'var(--radius-lg)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem',
                                    flexShrink: 0
                                }}>
                                    🧑‍⚕️
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                        Find a Therapist
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Search for mental health professionals near you
                                    </p>
                                </div>
                                <FiExternalLink style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                            </a>

                            <a
                                href="https://www.nami.org/Home"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--spacing-lg)',
                                    padding: 'var(--spacing-lg)',
                                    transition: 'all var(--transition-fast)',
                                    textDecoration: 'none'
                                }}
                            >
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    background: 'var(--primary-bg)',
                                    borderRadius: 'var(--radius-lg)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem',
                                    flexShrink: 0
                                }}>
                                    🏛️
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                        NAMI
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        National Alliance on Mental Illness
                                    </p>
                                </div>
                                <FiExternalLink style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                            </a>

                            <a
                                href="https://www.betterhelp.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--spacing-lg)',
                                    padding: 'var(--spacing-lg)',
                                    transition: 'all var(--transition-fast)',
                                    textDecoration: 'none'
                                }}
                            >
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    borderRadius: 'var(--radius-lg)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem',
                                    flexShrink: 0
                                }}>
                                    💻
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                        BetterHelp
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Online counseling and therapy services
                                    </p>
                                </div>
                                <FiExternalLink style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                            </a>

                            <a
                                href="https://www.7cups.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="card"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--spacing-lg)',
                                    padding: 'var(--spacing-lg)',
                                    transition: 'all var(--transition-fast)',
                                    textDecoration: 'none'
                                }}
                            >
                                <div style={{
                                    width: '56px',
                                    height: '56px',
                                    background: 'rgba(139, 92, 246, 0.1)',
                                    borderRadius: 'var(--radius-lg)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem',
                                    flexShrink: 0
                                }}>
                                    💬
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                                        7 Cups
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                                        Free online chat with trained listeners
                                    </p>
                                </div>
                                <FiExternalLink style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Disclaimer */}
                <div style={{
                    marginTop: 'var(--spacing-xl)',
                    padding: 'var(--spacing-lg)',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-lg)',
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--text-secondary)',
                    textAlign: 'center'
                }}>
                    <strong>Disclaimer:</strong> This information is for reference only and does not replace professional medical advice. If you are experiencing a mental health crisis, please contact a professional or call emergency services.
                </div>
            </div>
        </>
    )
}

export default Resources
