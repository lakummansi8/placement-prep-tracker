
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const links = [
        { name: 'Dashboard', path: '/' },
        { name: 'Questions', path: '/questions' },
        { name: 'Add Question', path: '/add-question' },
        { name: 'Revise Today', path: '/revise-today' },
        { name: 'Companies', path: '/companies' }
    ]

    return (
        <nav className="aurora-navbar">
            <div className="aurora-nav-inner">

                <Link to="/" className="aurora-brand">
                    <span className="brand-mark">P</span>
                    <span>Placement Prep</span>
                </Link>

                <div className="aurora-nav-links">
                    {links.map(link => {
                        const active = location.pathname === link.path

                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`aurora-nav-link ${active ? 'active' : ''}`}
                            >
                                {link.name}
                            </Link>
                        )
                    })}
                </div>

                <div className="aurora-nav-user">
                    <div className="user-avatar">
                        {(user?.name || 'S').charAt(0).toUpperCase()}
                    </div>

                    <span className="aurora-user-name">
                        {user?.name || 'Student'}
                    </span>

                    <button
                        onClick={handleLogout}
                        className="aurora-logout"
                    >
                        Logout
                    </button>
                </div>

            </div>
        </nav>
    )
}

export default Navbar
