
import { createContext, useContext, useEffect, useState } from 'react'
import API from '../api/axios'

const AuthContext = createContext()

const getStoredUser = () => {
    try {
        const storedUser = localStorage.getItem('user')
        return storedUser ? JSON.parse(storedUser) : null
    } catch {
        localStorage.removeItem('user')
        return null
    }
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(getStoredUser)

    const [token, setToken] = useState(
        () => localStorage.getItem('token')
    )

    const [isLoading, setIsLoading] = useState(
        () => Boolean(localStorage.getItem('token'))
    )

    const [isWelcomeTourOpen, setIsWelcomeTourOpen] = useState(false)

    // Validate saved token whenever authentication changes.
    useEffect(() => {
        let cancelled = false

        const checkAuthentication = async () => {
            if (!token) {
                setUser(null)
                setIsLoading(false)
                setIsWelcomeTourOpen(false)
                return
            }

            setIsLoading(true)

            try {
                const response = await API.get('/auth/me')

                if (cancelled) return

                const currentUser = response.data?.user || response.data

                if (!currentUser) {
                    throw new Error('Invalid user response')
                }

                setUser(currentUser)
                localStorage.setItem('user', JSON.stringify(currentUser))

            } catch (error) {
                if (cancelled) return

                localStorage.removeItem('token')
                localStorage.removeItem('user')

                setToken(null)
                setUser(null)
                setIsWelcomeTourOpen(false)

            } finally {
                if (!cancelled) {
                    setIsLoading(false)
                }
            }
        }

        checkAuthentication()

        return () => {
            cancelled = true
        }
    }, [token])

    // Automatically show the tour to users who have not completed it.
    useEffect(() => {
        if (user && user.tourDone === false) {
            setIsWelcomeTourOpen(true)
        }
    }, [user])

    // Handle expired tokens returned by the API.
    useEffect(() => {
        const handleUnauthorized = () => {
            localStorage.removeItem('token')
            localStorage.removeItem('user')

            setToken(null)
            setUser(null)
            setIsWelcomeTourOpen(false)
            setIsLoading(false)
        }

        window.addEventListener('auth:unauthorized', handleUnauthorized)

        return () => {
            window.removeEventListener('auth:unauthorized', handleUnauthorized)
        }
    }, [])

    const register = async (name, email, password) => {
        const response = await API.post('/auth/register', {
            name,
            email,
            password
        })

        const { user, token } = response.data

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))

        setUser(user)
        setToken(token)

        return response.data
    }

    const login = async (email, password) => {
        const response = await API.post('/auth/login', {
            email,
            password
        })

        const { user, token } = response.data

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))

        setUser(user)
        setToken(token)

        return response.data
    }

    // Open the tour manually from the navigation menu.
    const openWelcomeTour = () => {
        if (user) {
            setIsWelcomeTourOpen(true)
        }
    }

    // Save tour completion in the database.
    const completeWelcomeTour = async () => {
        const response = await API.put('/auth/tour-done', {
            tourDone: true
        })

        const updatedUser = {
            ...user,
            tourDone: true
        }

        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
        setIsWelcomeTourOpen(false)

        return response.data
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        setToken(null)
        setUser(null)
        setIsWelcomeTourOpen(false)
        setIsLoading(false)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isLoading,
                login,
                register,
                logout,
                isWelcomeTourOpen,
                openWelcomeTour,
                completeWelcomeTour,
                setIsWelcomeTourOpen
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    return useContext(AuthContext)
}
