
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PasswordStrengthBar from '../components/PasswordStrengthBar'

function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!name.trim() || !email.trim() || !password.trim()) {
            setError('Please fill in all fields.')
            return
        }

        try {
            setLoading(true)
            await register(name.trim(), email.trim(), password)
            navigate('/')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Registration failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const inputStyle = {
        width: '100%',
        padding: '13px 15px',
        marginTop: '8px',
        border: '1px solid rgba(184,160,232,0.25)',
        borderRadius: '10px',
        background: 'rgba(255,255,255,0.045)',
        color: '#F1ECF8',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    const labelStyle = {
        display: 'block',
        color: '#D5C9E8',
        fontSize: '13px',
        fontWeight: '600'
    }

    return (
        <div className="aurora-dashboard">
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '20px'
            }}>
                <div className="aurora-panel" style={{
                    width: '100%',
                    maxWidth: '460px',
                    padding: '32px',
                    borderRadius: '18px',
                    boxSizing: 'border-box',
                    border: '1px solid rgba(184,160,232,0.2)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.25)'
                }}>

                    <div style={{
                        textAlign: 'center',
                        marginBottom: '27px'
                    }}>
                        <div className="brand-mark" style={{
                            margin: '0 auto 16px'
                        }}>
                            P
                        </div>

                        <p className="dashboard-eyebrow">
                            START YOUR JOURNEY
                        </p>

                        <h1 style={{
                            color: '#F1ECF8',
                            fontSize: '28px',
                            margin: '10px 0'
                        }}>
                            Create Account
                        </h1>

                        <p style={{
                            color: '#B8ADC9',
                            fontSize: '14px',
                            margin: 0,
                            lineHeight: 1.6
                        }}>
                            Organize your placement preparation in one place.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '18px' }}>
                            <label style={labelStyle}>Password</label>

                            <div style={{
                                position: 'relative',
                                marginTop: '8px'
                            }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a password"
                                    style={{
                                        ...inputStyle,
                                        marginTop: 0,
                                        paddingRight: '48px'
                                    }}
                                    required
                                    minLength="6"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    title={showPassword ? 'Hide password' : 'Show password'}
                                    style={{
                                        position: 'absolute',
                                        right: '12px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#B8A0E8',
                                        cursor: 'pointer',
                                        padding: '5px',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    {showPassword ? (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 3l18 18" />
                                            <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                                            <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.3 4.5 9 7-.3 1.1-1.1 2.4-2.3 3.5" />
                                            <path d="M6.2 6.2C4.4 7.4 3.4 9.2 3 12c.7 2.5 4 7 9 7 1.1 0 2.2-.2 3.1-.6" />
                                        </svg>
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            </div>

                            <PasswordStrengthBar password={password} />
                        </div>

                        {error && (
                            <div className="dashboard-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                marginTop: '12px',
                                padding: '13px',
                                border: 'none',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                color: '#211B32',
                                fontSize: '14px',
                                fontWeight: '700',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>

                    </form>

                    <p style={{
                        textAlign: 'center',
                        color: '#B8ADC9',
                        fontSize: '14px',
                        marginTop: '22px',
                        marginBottom: 0
                    }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{
                            color: '#C9B5F2',
                            fontWeight: '600',
                            textDecoration: 'none'
                        }}>
                            Login
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    )
}

export default Register
