
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
    House,
    BookOpen,
    Plus,
    RefreshCw,
    Mic,
    Building2,
    GitBranch,
    MessageSquareText,
    Bot,
    ClipboardList,
    BriefcaseBusiness,
    Calculator,
    FileUser,
    UsersRound,
    Upload,
    History,
    LogOut,
    X,
    Menu,
    BookHeart,
    Tags,
    PlayCircle,
    Lightbulb
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const SCROLL_KEY = 'placement-sidebar-scroll'

const Navbar = () => {
    const { user, logout, openWelcomeTour } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [menuOpen, setMenuOpen] = useState(false)

    const sidebarLinksRef = useRef(null)

    useEffect(() => {
        setMenuOpen(false)
    }, [location.pathname])

    useLayoutEffect(() => {
        const sidebar = sidebarLinksRef.current

        if (!sidebar) return

        const savedPosition = sessionStorage.getItem(SCROLL_KEY)

        if (savedPosition !== null) {
            sidebar.scrollTop = Number(savedPosition)
        }
    }, [location.pathname])

    const handleSidebarScroll = (event) => {
        sessionStorage.setItem(
            SCROLL_KEY,
            String(event.currentTarget.scrollTop)
        )
    }

    const handleReplayTour = () => {
        openWelcomeTour()
        setMenuOpen(false)
    }

    const handleLogout = () => {
        sessionStorage.removeItem(SCROLL_KEY)
        logout()
        setMenuOpen(false)
        navigate('/login')
    }

    const links = [
        { name: 'Dashboard', path: '/', icon: House },

        { name: 'My Questions', path: '/questions', icon: BookOpen },
        { name: 'Add Question', path: '/questions/new', icon: Plus },
        { name: 'Colour Tags', path: '/tags', icon: Tags },

        { name: 'Revise Today', path: '/revise', icon: RefreshCw },
        { name: 'Speak Aloud', path: '/speak-aloud', icon: Mic },
        { name: 'Companies', path: '/companies', icon: Building2 },
        { name: 'Skill Tree', path: '/skill-tree', icon: GitBranch },
        { name: 'Interview Story Wall', path: '/stories', icon: MessageSquareText },
        { name: 'My Best Stories (STAR)', path: '/star-stories', icon: BookHeart },
        { name: 'Rejection to Lesson Board', path: '/lessons', icon: Lightbulb },
        { name: 'AI Mock Interview', path: '/ai-interview', icon: Bot },
        { name: 'Preparation Plan', path: '/company-plan', icon: ClipboardList },
        { name: 'Applications', path: '/applications', icon: BriefcaseBusiness },
        { name: 'Aptitude Practice', path: '/aptitude', icon: Calculator },
        { name: 'Resumes', path: '/resumes', icon: FileUser },
        { name: 'Study Groups', path: '/groups', icon: UsersRound },
        { name: 'Import Questions', path: '/import', icon: Upload },
        { name: 'Activity History', path: '/activity', icon: History }
    ]

    const isActive = (path) => {
        if (path === '/') {
            return location.pathname === '/'
        }

        if (path === '/revise') {
            return (
                location.pathname === '/revise' ||
                location.pathname.startsWith('/revise/') ||
                location.pathname === '/revise-today'
            )
        }

        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        )
    }

    return (
        <>
            <style>
                {`
                    .aurora-sidebar-links {
                        scrollbar-width: none;
                        -ms-overflow-style: none;
                    }

                    .aurora-sidebar-links::-webkit-scrollbar {
                        display: none;
                        width: 0;
                        height: 0;
                    }

                    .aurora-sidebar-icon {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        flex-shrink: 0;
                    }

                    .aurora-sidebar-icon svg {
                        width: 19px;
                        height: 19px;
                        stroke-width: 1.9;
                    }
                `}
            </style>

            <div className="aurora-mobile-topbar">
                <button
                    className="aurora-menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>

                <Link to="/" className="aurora-brand">
                    <span className="brand-mark">P</span>
                    <span>Placement Prep</span>
                </Link>
            </div>

            {menuOpen && (
                <button
                    className="aurora-sidebar-backdrop"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation menu"
                />
            )}

            <aside
                className={`aurora-sidebar ${menuOpen ? 'sidebar-open' : ''}`}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100vh',
                    height: '100dvh',
                    overflow: 'hidden'
                }}
            >
                <div style={{ flexShrink: 0 }}>
                    <Link to="/" className="aurora-brand aurora-sidebar-brand">
                        <span className="brand-mark">P</span>
                        <span>Placement Prep</span>
                    </Link>

                    <div className="aurora-sidebar-label">
                        WORKSPACE
                    </div>
                </div>

                <nav
                    ref={sidebarLinksRef}
                    className="aurora-sidebar-links"
                    onScroll={handleSidebarScroll}
                    style={{
                        flex: '1 1 auto',
                        minHeight: 0,
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none'
                    }}
                >
                    {links.map((link) => {
                        const active = isActive(link.path)
                        const Icon = link.icon

                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`aurora-sidebar-link ${active ? 'active' : ''}`}
                            >
                                <span className="aurora-sidebar-icon">
                                    <Icon />
                                </span>

                                <span>{link.name}</span>

                                {link.name === 'Add Question' && (
                                    <span className="aurora-add-indicator">
                                        NEW
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                <div
                    className="aurora-sidebar-bottom"
                    style={{
                        flexShrink: 0,
                        marginTop: 0
                    }}
                >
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

                    {user?.tourDone === true && (
                        <button
                            onClick={handleReplayTour}
                            className="aurora-sidebar-logout"
                            style={{ marginBottom: '6px' }}
                        >
                            <PlayCircle size={18} />
                            Replay Welcome Tour
                        </button>
                    )}

                    <button
                        onClick={handleLogout}
                        className="aurora-sidebar-logout"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>
        </>
    )
}

export default Navbar
