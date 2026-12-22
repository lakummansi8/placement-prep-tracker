
import { useEffect, useState } from 'react'
import API from '../api/axios'
import Navbar from '../components/Navbar'

function ReviseToday() {
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchQuestions = async () => {
        try {
            setLoading(true)

            const response = await API.get('/questions/due')

            setQuestions(response.data?.questions || [])
            setError('')
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load questions.')
        } finally {
            setLoading(false)
        }
    }

    const markRevised = async (id) => {
        try {
            await API.put(`/questions/${id}/revise`)
            await fetchQuestions()
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to revise question.')
        }
    }

    useEffect(() => {
        fetchQuestions()
    }, [])

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div className="dashboard-welcome">
                    <p className="dashboard-eyebrow">DAILY PRACTICE</p>
                    <h1>Revise Today</h1>
                    <p>Review the questions scheduled for revision today.</p>
                </div>

                <section className="aurora-panel">
                    <h2>Questions Due Today</h2>

                    {loading && (
                        <p className="aurora-loading">Loading questions...</p>
                    )}

                    {!loading && error && (
                        <p className="dashboard-error">{error}</p>
                    )}

                    {!loading && !error && questions.length === 0 && (
                        <div className="empty-state">
                            <h3>You're all caught up!</h3>
                            <p>No questions are due for revision today.</p>
                        </div>
                    )}

                    {!loading && !error && questions.map((question) => (
                        <div className="due-item" key={question._id}>
                            <div>
                                <h3>{question.title}</h3>
                                <p>{question.topic}</p>
                                <span className="difficulty-tag">
                                    {question.difficulty}
                                </span>
                            </div>

                            <button onClick={() => markRevised(question._id)}>
                                Revised
                            </button>
                        </div>
                    ))}
                </section>
            </main>
        </div>
    )
}

export default ReviseToday
