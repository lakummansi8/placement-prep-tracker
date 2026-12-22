
import { useEffect, useState } from 'react'
import API from '../api/axios'
import Navbar from '../components/Navbar'

function ReviseToday() {
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [revisingId, setRevisingId] = useState(null)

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
            setRevisingId(id)
            setError('')

            await API.put(`/questions/${id}/revise`)
            await fetchQuestions()

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to revise question.')
        } finally {
            setRevisingId(null)
        }
    }

    useEffect(() => {
        fetchQuestions()
    }, [])

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">

                {/* Page Heading */}
                <div className="dashboard-welcome">
                    <div>
                        <p className="dashboard-eyebrow">
                            DAILY PRACTICE
                        </p>

                        <h1>Revise Today</h1>

                        <p>
                            Review your previously solved questions and
                            strengthen your coding knowledge.
                        </p>
                    </div>
                </div>

                {/* Revision Section */}
                <section className="aurora-panel">

                    <div className="panel-heading">
                        <div>
                            <p className="panel-eyebrow">YOUR REVISION LIST</p>
                            <h3>Questions Due Today</h3>
                        </div>

                        <span className="deadline-count">
                            {questions.length} Due
                        </span>
                    </div>

                    {loading && (
                        <div className="empty-state">
                            <p>Loading questions...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="dashboard-error">
                            {error}
                        </div>
                    )}

                    {!loading && !error && questions.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">✓</div>
                            <p>You're all caught up!</p>
                            <span>No questions are due for revision today.</span>
                        </div>
                    )}

                    {!loading && !error && questions.map((question, index) => (
                        <div className="due-item" key={question._id}>

                            <div className="due-number">
                                {index + 1}
                            </div>

                            <div className="due-info">
                                <h4>{question.title}</h4>

                                <div className="due-meta">
                                    <span>{question.topic}</span>

                                    <span className={`difficulty-tag ${question.difficulty?.toLowerCase()}`}>
                                        {question.difficulty}
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={revisingId === question._id}
                                onClick={() => markRevised(question._id)}
                                style={{
                                    padding: '10px 16px',
                                    background: 'rgba(168,216,203,0.12)',
                                    color: '#A8D8CB',
                                    border: '1px solid rgba(168,216,203,0.25)',
                                    borderRadius: '9px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    opacity: revisingId === question._id ? 0.6 : 1
                                }}
                            >
                                {revisingId === question._id ? 'Saving...' : '✓ Revised'}
                            </button>

                        </div>
                    ))}

                </section>
            </main>
        </div>
    )
}

export default ReviseToday
