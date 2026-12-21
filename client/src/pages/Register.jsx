
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AuthForm from '../components/AuthForm'
import { useAuth } from '../context/AuthContext'

const Register = () => {

    const { register } = useAuth()
    const navigate = useNavigate()

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleRegister = async (formData) => {

        setError('')
        setLoading(true)

        try {

            await register(
                formData.name,
                formData.email,
                formData.password
            )

            navigate('/')

        } catch (error) {

            setError(
                error.response?.data?.message ||
                'Registration failed. Please try again.'
            )

        } finally {

            setLoading(false)

        }
    }

    return (

        <div style={{
            minHeight: '100vh',
            width: '100%',
            background: 'linear-gradient(135deg, #211B32, #30283F, #453650)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            boxSizing: 'border-box',
            position: 'relative',
            overflow: 'hidden'
        }}>

            <div style={{
                position: 'absolute',
                width: '350px',
                height: '350px',
                borderRadius: '50%',
                background: 'rgba(184,160,232,0.16)',
                filter: 'blur(90px)',
                top: '-100px',
                left: '-100px'
            }} />

            <div style={{
                position: 'absolute',
                width: '350px',
                height: '350px',
                borderRadius: '50%',
                background: 'rgba(213,165,203,0.14)',
                filter: 'blur(90px)',
                bottom: '-120px',
                right: '-100px'
            }} />

            <div style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 1
            }}>

                <AuthForm
                    mode="register"
                    onSubmit={handleRegister}
                    loading={loading}
                    error={error}
                />

            </div>

        </div>
    )
}

export default Register
