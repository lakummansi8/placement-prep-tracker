

import { useState } from 'react'
import { Link } from 'react-router-dom'

const AuthForm = ({ onSubmit, loading, error, mode = 'register' }) => {
    const isLogin = mode === 'login'

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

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
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={inputStyle}
                        minLength="6"
                        required
                    />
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
