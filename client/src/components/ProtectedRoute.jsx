
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from './Navbar'

const ProtectedRoute = () => {
    const { token, isLoading } = useAuth()

    if (isLoading) {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    display: 'grid',
                    placeItems: 'center',
                    background: '#211B32',
                    color: '#F0EAF7'
                }}
            >
                Checking your session...
            </div>
        )
    }

    if (!token) {
        return <Navigate to="/login" replace />
    }

    return (
        <>
            <Navbar />
            <Outlet />
        </>
    )
}

export default ProtectedRoute
