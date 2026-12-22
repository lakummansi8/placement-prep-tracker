
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Register from './pages/Register'
import Login from './pages/Login'
import Companies from './pages/Companies'
import ReviseToday from './pages/ReviseToday'
import Dashboard from './pages/Dashboard'
import Questions from './pages/Questions'
import AddQuestion from './pages/AddQuestion'

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/auth/register" element={<Register />} />
                    <Route path="/companies" element={<Companies />} />
                    <Route path="/revise" element={<ReviseToday />} />
                    <Route path="/revise-today" element={<ReviseToday />} />


                    {/* Protected Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/questions" element={<Questions />} />
                        <Route path="/questions/new" element={<AddQuestion />} />
                    </Route>

                    {/* Unknown Routes */}
                    <Route path="*" element={<Navigate to="/" replace />} />


                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
