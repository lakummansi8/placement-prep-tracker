
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AuthForm from '../components/AuthForm'
import { useAuth } from '../context/AuthContext'

const Login = () => {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleLogin = async (formData) => {
        setError('')

        if (!formData.email.trim() || !formData.password) {
            setError('Please enter your email and password.')
            return
        }

        setLoading(true)

        try {
            await login(
                formData.email.trim(),
                formData.password
            )

            navigate('/')

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Login failed. Please check your email and password.'
            )

        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #211B32, #30283F, #453650)'
        }}>

            <div style={{
                position: 'absolute',
                width: '300px',
                height: '300px',
                borderRadius: '50%',
                background: 'rgba(184,160,232,0.18)',
                filter: 'blur(90px)',
                top: '-100px',
                left: '-80px'
            }} />

            <div style={{
                position: 'absolute',
                width: '300px',
                height: '300px',
                borderRadius: '50%',
                background: 'rgba(213,165,203,0.16)',
                filter: 'blur(90px)',
                bottom: '-100px',
                right: '-80px'
            }} />

            <div style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 1
            }}>

                <AuthForm
                    mode="login"
                    onSubmit={handleLogin}
                    loading={loading}
                    error={error}
                />

            </div>

        </div>
    )
}

export default Login
