
import { useEffect, useState } from 'react'
import API from '../api/axios'
import Navbar from '../components/Navbar'
import ReviseCard from '../components/ReviseCard'

function ReviseToday() {
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [revisingId, setRevisingId] = useState(null)

    const fetchDueQuestions = async () => {
        try {
            setLoading(true)

            const response = await API.get('/questions/due')
            const data = response.data

            let dueQuestions = []

            if (Array.isArray(data)) {
                dueQuestions = data
            } else if (Array.isArray(data.questions)) {
                dueQuestions = data.questions
            } else if (Array.isArray(data.dueQuestions)) {
                dueQuestions = data.dueQuestions
            } else if (Array.isArray(data.data)) {
                dueQuestions = data.data
            } else if (Array.isArray(data.data?.questions)) {
                dueQuestions = data.data.questions
            } else {
                throw new Error('Unexpected response received from server.')
            }

            setQuestions(dueQuestions)
            setError('')
        } catch (err) {
            setQuestions([])
            setError(
                err.response?.data?.message ||
                err.message ||
                'Failed to load questions.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDueQuestions()
    }, [])

    const markRevised = async (id) => {
        try {
            setRevisingId(id)
            await API.put(`/questions/${id}/revise`)
            await fetchDueQuestions()
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update revision.')
        } finally {
            setRevisingId(null)
        }
    }

    const formatDate = (date) => {
        if (!date) return 'Not available'

        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    return (
        <>
            <Navbar />

            <main style={{
                width: '100%',
                minHeight: '100vh',
                padding: '50px 4%',
                boxSizing: 'border-box'
            }}>
                <div style={{
                    width: '100%',
                    maxWidth: '1500px',
                    margin: '0 auto'
                }}>

                    <div className="page-header" style={{
                        marginBottom: '36px'
                    }}>
                        <span className="panel-eyebrow">
                            DAILY PRACTICE
                        </span>

                        <h1 style={{
                            fontSize: '36px',
                            margin: '12px 0'
                        }}>
                            Revise Today
                        </h1>

                        <p>
                            Review your previously solved questions and strengthen your coding knowledge.
                        </p>
                    </div>

                    <section style={{
                        width: '100%',
                        minHeight: '325px',
                        padding: '28px',
                        borderRadius: '18px',
                        background: 'linear-gradient(145deg, rgba(53, 44, 72, 0.9), rgba(41, 34, 58, 0.94))',
                        border: '1px solid rgba(184, 160, 232, 0.15)',
                        boxShadow: '0 12px 35px rgba(0, 0, 0, 0.14)',
                        boxSizing: 'border-box'
                    }}>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '15px',
                            flexWrap: 'wrap',
                            marginBottom: '28px'
                        }}>
                            <div>
                                <span className="panel-eyebrow">
                                    YOUR REVISION LIST
                                </span>

                                <h2 style={{
                                    color: '#F0EAF7',
                                    fontSize: '22px',
                                    margin: '10px 0 0'
                                }}>
                                    Questions Due Today
                                </h2>
                            </div>

                            <span style={{
                                padding: '9px 13px',
                                borderRadius: '9px',
                                background: 'rgba(168, 216, 203, 0.1)',
                                border: '1px solid rgba(168, 216, 203, 0.15)',
                                color: '#A8D8CB',
                                fontSize: '13px',
                                fontWeight: '650'
                            }}>
                                {questions.length} Due
                            </span>
                        </div>

                        {loading ? (
                            <div className="empty-state">
                                <p>Loading questions...</p>
                            </div>
                        ) : error ? (
                            <div className="empty-state">
                                <p>{error}</p>
                            </div>
                        ) : questions.length === 0 ? (
                            <div className="empty-state" style={{
                                minHeight: '180px'
                            }}>
                                <div className="empty-icon">
                                    ✓
                                </div>

                                <p>You're all caught up!</p>

                                <span>
                                    No questions are due for revision today.
                                </span>
                            </div>
                        ) : (
                            questions.map((question, index) => {
                                const revisionCount = question.revisions?.length || 0

                                const nextInterval =
                                    revisionCount === 0 ? 3 :
                                    revisionCount === 1 ? 7 : 15

                                return (
                                    <ReviseCard
                                        key={question._id}
                                        question={question}
                                        index={index}
                                        formatDate={formatDate}
                                        revisionCount={revisionCount}
                                        nextInterval={nextInterval}
                                        revisingId={revisingId}
                                        markRevised={markRevised}
                                    />
                                )
                            })
                        )}

                    </section>
                </div>
            </main>
        </>
    )
}

export default ReviseToday
