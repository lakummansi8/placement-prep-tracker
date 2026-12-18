
import { createContext, useContext, useState } from 'react'
import API from '../api/axios'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem('user')) || null
    )

    const [token, setToken] = useState(
        localStorage.getItem('token') || null
    )

    const register = async (name, email, password) => {

        const response = await API.post('/auth/register', {
            name,
            email,
            password
        })

        const { user, token } = response.data

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))

        setToken(token)
        setUser(user)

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

        setToken(token)
        setUser(user)

        return response.data
    }

    const logout = () => {

        localStorage.removeItem('token')
        localStorage.removeItem('user')

        setToken(null)
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            register,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    return useContext(AuthContext)
}
