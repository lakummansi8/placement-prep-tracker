
import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [menuOpen, setMenuOpen] = useState(false)

    useEffect(() => {
        setMenuOpen(false)
    }, [location.pathname])

    const handleLogout = () => {
        logout()
        setMenuOpen(false)
        navigate('/login')
    }

    const links = [
        { name: 'Dashboard', path: '/', icon: '⌂' },
        { name: 'My Questions', path: '/questions', icon: '▤' },
        { name: 'Add Question', path: '/questions/new', icon: '+' },
        { name: 'Revise Today', path: '/revise', icon: '↻' },
        { name: 'Companies', path: '/companies', icon: '▣' },
        { name: 'Import Questions', path: '/import', icon: '⇧' }
    ]

    const isActive = (path) => {
        if (path === '/') {
            return location.pathname === '/'
        }

        if (path === '/revise') {
            return location.pathname === '/revise' ||
                location.pathname.startsWith('/revise/') ||
                location.pathname === '/revise-today'
        }

        return location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
    }

    return (
        <>
            {/* Mobile top bar */}
            <div className="aurora-mobile-topbar">
                <button
                    className="aurora-menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? '✕' : '☰'}
                </button>

                <Link to="/" className="aurora-brand">
                    <span className="brand-mark">P</span>
                    <span>Placement Prep</span>
                </Link>
            </div>

            {/* Mobile backdrop */}
            {menuOpen && (
                <button
                    className="aurora-sidebar-backdrop"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation menu"
                />
            )}

            {/* Sidebar */}
            <aside className={`aurora-sidebar ${menuOpen ? 'sidebar-open' : ''}`}>

                <Link to="/" className="aurora-brand aurora-sidebar-brand">
                    <span className="brand-mark">P</span>
                    <span>Placement Prep</span>
                </Link>

                <div className="aurora-sidebar-label">
                    WORKSPACE
                </div>

                <nav className="aurora-sidebar-links">
                    {links.map((link) => {
                        const active = isActive(link.path)

                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`aurora-sidebar-link ${active ? 'active' : ''}`}
                            >
                                <span className="aurora-sidebar-icon">
                                    {link.icon}
                                </span>

                                <span>{link.name}</span>

                                {link.name === 'Add Question' && (
                                    <span className="aurora-add-indicator">NEW</span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                <div className="aurora-sidebar-bottom">
                    <div className="aurora-profile">
                        <div className="user-avatar">
                            {(user?.name || 'S').charAt(0).toUpperCase()}
                        </div>

                        <div className="aurora-profile-details">
                            <span className="aurora-user-name">
                                {user?.name || 'Student'}
                            </span>

                            <span className="aurora-user-role">
                                Student Account
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="aurora-sidebar-logout"
                    >
                        <span>↪</span>
                        Logout
                    </button>
                </div>

            </aside>
        </>
    )
}

export default Navbar
