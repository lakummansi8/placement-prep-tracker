
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Pages
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Questions from './pages/Questions'
import AddQuestion from './pages/AddQuestion'
import ReviseToday from './pages/ReviseToday'
import Companies from './pages/Companies'

function App() {

    return (
        <AuthProvider>
            <BrowserRouter>

                <Routes>

                    {/* Public Routes */}
                    <Route path="/register" element={<Register />} />
                    <Route path="/login" element={<Login />} />

                    {/* Protected Routes */}
                    <Route path="/" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/questions" element={
                        <ProtectedRoute>
                            <Questions />
                        </ProtectedRoute>
                    } />

                    <Route path="/questions/new" element={
                        <ProtectedRoute>
                            <AddQuestion />
                        </ProtectedRoute>
                    } />

                    <Route path="/revise" element={
                        <ProtectedRoute>
                            <ReviseToday />
                        </ProtectedRoute>
                    } />

                    <Route path="/companies" element={
                        <ProtectedRoute>
                            <Companies />
                        </ProtectedRoute>
                    } />

                </Routes>

            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
