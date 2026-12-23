
import { useState } from 'react'
import { Link } from 'react-router-dom'

const AuthForm = ({ onSubmit, loading, error, mode = 'register' }) => {
    const isLogin = mode === 'login'

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()

        if (!email.trim() || !password || (!isLogin && !name.trim())) {
            return
        }

        onSubmit({
            name: name.trim(),
            email: email.trim(),
            password
        })
    }

    const inputStyle = {
        width: '100%',
        padding: '13px 15px',
        border: '1px solid #E5DFED',
        borderRadius: '10px',
        background: '#FAF9FC',
        color: '#30283F',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    const labelStyle = {
        display: 'block',
        marginBottom: '8px',
        fontSize: '13px',
        fontWeight: '600',
        color: '#51465F'
    }

    return (
        <div style={{
            width: '100%',
            maxWidth: '430px',
            padding: '35px',
            background: '#FFFFFF',
            borderRadius: '20px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            boxSizing: 'border-box'
        }}>

            <div style={{ marginBottom: '28px' }}>
                <p style={{
                    color: '#9273C6',
                    fontSize: '12px',
                    fontWeight: '700',
                    letterSpacing: '1.5px',
                    marginBottom: '10px'
                }}>
                    PLACEMENT PREP TRACKER
                </p>

                <h1 style={{
                    color: '#211B32',
                    fontSize: '27px',
                    margin: '0 0 8px'
                }}>
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h1>

                <p style={{
                    color: '#898096',
                    fontSize: '14px',
                    margin: 0,
                    lineHeight: '1.6'
                }}>
                    {isLogin
                        ? 'Login to continue your placement preparation.'
                        : 'Start tracking your placement preparation.'}
                </p>
            </div>

            <form onSubmit={handleSubmit}>

                {!isLogin && (
                    <div style={{ marginBottom: '18px' }}>
                        <label style={labelStyle}>Full Name</label>
                        <input
                            type="text"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            style={inputStyle}
                            required
                        />
                    </div>
                )}

                <div style={{ marginBottom: '18px' }}>
                    <label style={labelStyle}>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={inputStyle}
                        required
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label style={labelStyle}>Password</label>

                    <div style={{
                        position: 'relative',
                        marginTop: '8px'
                    }}>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                ...inputStyle,
                                paddingRight: '48px'
                            }}
                            minLength="6"
                            required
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
                                color: '#9273C6',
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
                </div>

                {error && (
                    <div style={{
                        padding: '12px',
                        background: '#FFF0F3',
                        color: '#B74766',
                        borderRadius: '9px',
                        fontSize: '13px',
                        marginBottom: '18px'
                    }}>
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: '100%',
                        padding: '14px',
                        border: 'none',
                        borderRadius: '10px',
                        background: 'linear-gradient(110deg, #B8A0E8, #D5A5CB)',
                        color: '#211B32',
                        fontWeight: '700',
                        fontSize: '14px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1
                    }}
                >
                    {loading
                        ? 'Please wait...'
                        : isLogin
                            ? 'Login to Account →'
                            : 'Create Account →'}
                </button>

            </form>

            <p style={{
                textAlign: 'center',
                marginTop: '23px',
                marginBottom: 0,
                fontSize: '13px',
                color: '#898096'
            }}>
                {isLogin
                    ? "Don't have an account? "
                    : 'Already have an account? '}

                <Link
                    to={isLogin ? '/register' : '/login'}
                    style={{
                        color: '#9273C6',
                        fontWeight: '700',
                        textDecoration: 'none'
                    }}
                >
                    {isLogin ? 'Register' : 'Login'}
                </Link>
            </p>

        </div>
    )
}

export default AuthForm
