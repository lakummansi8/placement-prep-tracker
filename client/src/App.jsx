
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import WelcomeTour from './components/WelcomeTour'

import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Questions from './pages/Questions'
import AddQuestion from './pages/AddQuestion'
import ReviseToday from './pages/ReviseToday'
import Companies from './pages/Companies'
import ApplicationBoard from './pages/ApplicationBoard'
import ActivityPage from './pages/ActivityPage'
import AptitudeTestPage from './pages/AptitudeTestPage'
import ImportQuestionsPage from './pages/ImportQuestionsPage'
import ResumesPage from './pages/ResumesPage'
import GroupPage from './pages/GroupPage'
import MockInterviewPage from './pages/MockInterviewPage'
import AiInterviewPage from './pages/AiInterviewPage'
import SessionReport from './pages/SessionReport'
import CompanyPlanPage from './pages/CompanyPlanPage'
import SkillTreePage from './pages/SkillTreePage'
import StoryWallPage from './pages/StoryWallPage'
import SpeakAloudPage from './pages/SpeakAloudPage'
import StarStoriesPage from './pages/StarStoriesPage'
import TagManagerPage from './pages/TagManagerPage'
import LessonBoardPage from './pages/LessonBoardPage'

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
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Dashboard />} />

                        <Route path="/questions" element={<Questions />} />
                        <Route path="/questions/new" element={<AddQuestion />} />

                        <Route path="/revise" element={<ReviseToday />} />
                        <Route path="/revise-today" element={<ReviseToday />} />

                        <Route path="/companies" element={<Companies />} />
                        <Route path="/applications" element={<ApplicationBoard />} />

                        <Route path="/aptitude" element={<AptitudeTestPage />} />
                        <Route path="/resumes" element={<ResumesPage />} />
                        <Route path="/groups" element={<GroupPage />} />
                        <Route path="/import" element={<ImportQuestionsPage />} />
                        <Route path="/activity" element={<ActivityPage />} />

                        <Route path="/skill-tree" element={<SkillTreePage />} />
                        <Route path="/stories" element={<StoryWallPage />} />

                        <Route
                            path="/speak-aloud"
                            element={<SpeakAloudPage />}
                        />

                        <Route
                            path="/star-stories"
                            element={<StarStoriesPage />}
                        />

                        <Route path="/tags" element={<TagManagerPage />} />

                        <Route
                            path="/lessons"
                            element={<LessonBoardPage />}
                        />

                        <Route
                            path="/companies/:companyId/mock-interview"
                            element={<MockInterviewPage />}
                        />

                        <Route
                            path="/ai-interview"
                            element={<AiInterviewPage />}
                        />

                        <Route
                            path="/companies/:companyId/preparation-plan"
                            element={<CompanyPlanPage />}
                        />

                        <Route
                            path="/company-plan"
                            element={<CompanyPlanPage />}
                        />

                        <Route
                            path="/mock-sessions/:sessionId"
                            element={<SessionReport />}
                        />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>

                <WelcomeTour />
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
