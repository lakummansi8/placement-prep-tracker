
import axios from 'axios'

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
})

// Add JWT token to every request.
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')

    if (token) {
        config.headers.set('Authorization', `Bearer ${token}`)
    }

    return config
})

// Handle unauthorized responses.
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            window.dispatchEvent(new Event('auth:unauthorized'))
        }

        return Promise.reject(error)
    }
)

export default API
