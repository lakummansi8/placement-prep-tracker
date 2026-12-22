
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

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
                <Toaster
                    position="top-right"
                    toastOptions={{
                        duration: 3000,
                        style: {
                            background: '#30283F',
                            color: '#F0EAF7',
                            border: '1px solid rgba(184,160,232,0.25)',
                            borderRadius: '12px',
                            padding: '14px 18px',
                            fontSize: '14px'
                        },
                        success: {
                            iconTheme: {
                                primary: '#A8D8CB',
                                secondary: '#211B32'
                            }
                        },
                        error: {
                            iconTheme: {
                                primary: '#F28B9D',
                                secondary: '#211B32'
                            }
                        }
                    }}
                />

                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/auth/register" element={<Register />} />
                    <Route path="/companies" element={<Companies />} />
                    <Route path="/revise" element={<ReviseToday />} />
                    <Route path="/revise-today" element={<ReviseToday />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/questions" element={<Questions />} />
                        <Route path="/questions/new" element={<AddQuestion />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
