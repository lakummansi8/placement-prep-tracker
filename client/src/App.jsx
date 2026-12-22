
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import Register from './pages/Register'
import Login from './pages/Login'
import Companies from './pages/Companies'
import ReviseToday from './pages/ReviseToday'

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Companies />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/auth/register" element={<Register />} />
                    <Route path="/companies" element={<Companies />} />
                    <Route path="/revise" element={<ReviseToday />} />
                    <Route path="/revise-today" element={<ReviseToday />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
