
import { useState } from 'react'
import { Link } from 'react-router-dom'

const AuthForm = ({ mode, onSubmit, loading, error }) => {

    const isRegister = mode === 'register'

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()

        if (isRegister && !name.trim()) {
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
        borderRadius: '11px',
        background: '#F9F7FC',
        color: '#30283F',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    const labelStyle = {
        display: 'block',
        marginBottom: '8px',
        color: '#51465F',
        fontSize: '13px',
        fontWeight: '600'
    }

    return (

        <div style={{
            width: '100%',
            maxWidth: '440px',
            padding: '36px',
            background: '#FFFFFF',
            borderRadius: '22px',
            boxShadow: '0 25px 70px rgba(12,8,25,0.25)',
            boxSizing: 'border-box'
        }}>

            <div style={{ marginBottom: '28px' }}>

                <div style={{
                    width: '45px',
                    height: '45px',
                    borderRadius: '13px',
                    background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                    marginBottom: '20px'
                }}>
                    ✦
                </div>

                <h1 style={{
                    color: '#211B32',
                    fontSize: '27px',
                    margin: '0 0 9px',
                    letterSpacing: '-0.7px'
                }}>
                    {isRegister ? 'Create your account' : 'Welcome back'}
                </h1>

                <p style={{
                    color: '#898096',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    margin: 0
                }}>
                    {isRegister
                        ? 'Start organising your placement preparation.'
                        : 'Continue your placement preparation journey.'}
                </p>

            </div>

            <form onSubmit={handleSubmit}>

                {isRegister && (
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

                <div style={{ marginBottom: '22px' }}>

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
                        borderRadius: '10px',
                        background: '#FFF0F3',
                        color: '#B74766',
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
                        borderRadius: '11px',
                        background: 'linear-gradient(110deg, #B8A0E8, #D5A5CB)',
                        color: '#211B32',
                        fontSize: '14px',
                        fontWeight: '700',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                        boxShadow: '0 7px 20px rgba(184,160,232,0.3)'
                    }}
                >
                    {loading
                        ? 'Please wait...'
                        : isRegister ? 'Create Account →' : 'Login →'}
                </button>

            </form>

            <div style={{
                height: '1px',
                background: '#EEEAF3',
                margin: '25px 0 20px'
            }} />

            <p style={{
                textAlign: 'center',
                color: '#898096',
                fontSize: '13px',
                margin: 0
            }}>
                {isRegister
                    ? 'Already have an account? '
                    : "Don't have an account? "}

                <Link
                    to={isRegister ? '/login' : '/register'}
                    style={{
                        color: '#9273C6',
                        fontWeight: '700',
                        textDecoration: 'none'
                    }}
                >
                    {isRegister ? 'Login' : 'Register'}
                </Link>
            </p>

        </div>
    )
}

export default AuthForm
