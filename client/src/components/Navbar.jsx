
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const linkStyle = {
        color: '#D8CDE8',
        textDecoration: 'none',
        fontSize: '13px',
        fontWeight: '500',
        whiteSpace: 'nowrap'
    }

    return (
        <nav style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '72px',
            boxSizing: 'border-box',
            zIndex: 1000,
            background: 'rgba(48,40,63,0.96)',
            backdropFilter: 'blur(14px)',
            borderBottom: '1px solid rgba(184,160,232,0.2)',
            padding: '0 5%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '15px'
        }}>
            <Link to="/" style={{
                color: '#B8A0E8',
                fontSize: '19px',
                fontWeight: '700',
                textDecoration: 'none',
                whiteSpace: 'nowrap'
            }}>
                Placement Prep Tracker
            </Link>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '18px',
                flexWrap: 'wrap'
            }}>
                <Link to="/" style={linkStyle}>Dashboard</Link>
                <Link to="/questions" style={linkStyle}>Questions</Link>
                <Link to="/add-question" style={linkStyle}>Add Question</Link>
                <Link to="/revise-today" style={linkStyle}>Revise Today</Link>
                <Link to="/companies" style={linkStyle}>Companies</Link>

                <span style={{
                    color: '#A8D8CB',
                    fontSize: '12px',
                    whiteSpace: 'nowrap'
                }}>
                    {user?.name || 'Student'}
                </span>

                <button
                    onClick={handleLogout}
                    style={{
                        background: 'rgba(213,165,203,0.15)',
                        color: '#D5A5CB',
                        border: '1px solid rgba(213,165,203,0.3)',
                        borderRadius: '8px',
                        padding: '8px 13px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                    }}
                >
                    Logout
                </button>
            </div>
        </nav>
    )
}

export default Navbar
