
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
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

    return (
        <div className="aurora-dashboard">
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '25px'
            }}>
                <div className="aurora-panel" style={{
                    width: '100%',
                    maxWidth: '460px',
                    padding: '35px'
                }}>
                    <div style={{
                        textAlign: 'center',
                        marginBottom: '28px'
                    }}>
                        <div className="brand-mark" style={{
                            margin: '0 auto 18px'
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

                        <p style={{ color: '#B8ADC9', fontSize: '14px' }}>
                            Organize your placement preparation in one place.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '18px' }}>
                            <label>Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                required
                                style={{ width: '100%', marginTop: '8px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '18px' }}>
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                style={{ width: '100%', marginTop: '8px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '18px' }}>
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Create a password"
                                required
                                style={{ width: '100%', marginTop: '8px' }}
                            />
                        </div>

                        {error && (
                            <p className="dashboard-error">{error}</p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            style={{ width: '100%', marginTop: '12px' }}
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <p style={{
                        textAlign: 'center',
                        color: '#B8ADC9',
                        fontSize: '14px',
                        marginTop: '22px'
                    }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{
                            color: '#C9B5F2',
                            fontWeight: '600'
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
