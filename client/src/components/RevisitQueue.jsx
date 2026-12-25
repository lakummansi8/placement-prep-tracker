
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import API from '../api/axios'

const RevisitQueue = () => {
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updatingId, setUpdatingId] = useState(null)
    const [refreshKey, setRefreshKey] = useState(0)

    useEffect(() => {
        const fetchRevisitQuestions = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await API.get('/questions/revisit')
                const data = response.data

                const questionList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.questions)
                        ? data.questions
                        : []

                setQuestions(questionList)
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load weak questions. Please try again.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchRevisitQuestions()
    }, [refreshKey])

    const completeRevisit = async (question) => {
        try {
            setUpdatingId(question._id)

            const response = await API.put(
                `/questions/${question._id}/revisit`,
                { action: 'complete' }
            )

            setQuestions(previousQuestions =>
                previousQuestions.filter(
                    item => item._id !== question._id
                )
            )

            toast.success(response.data.message || 'Revisit completed!')
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to complete revisit.'
            )
        } finally {
            setUpdatingId(null)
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
        <section style={{
            padding: '25px',
            marginBottom: '25px',
            borderRadius: '16px',
            background: 'linear-gradient(145deg, rgba(53,44,72,0.9), rgba(41,34,58,0.94))',
            border: '1px solid rgba(184,160,232,0.2)',
            boxShadow: '0 12px 30px rgba(0,0,0,0.12)'
        }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
                marginBottom: '22px'
            }}>
                <div>
                    <p className="panel-eyebrow">
                        SMART REVISION
                    </p>

                    <h2 style={{
                        color: '#F0EAF7',
                        fontSize: '22px',
                        margin: '9px 0 0'
                    }}>
                        Weak Question Revisit
                    </h2>

                    <p style={{
                        color: '#BDB2CE',
                        fontSize: '13px',
                        margin: '7px 0 0'
                    }}>
                        Revisit weak questions after 3 days and then after 7 days.
                    </p>
                </div>

                <span style={{
                    padding: '9px 13px',
                    borderRadius: '9px',
                    background: 'rgba(168,216,203,0.1)',
                    border: '1px solid rgba(168,216,203,0.15)',
                    color: '#A8D8CB',
                    fontSize: '13px',
                    fontWeight: '650'
                }}>
                    {questions.length} Due
                </span>
            </div>

            {loading ? (
                <div className="empty-state">
                    <p>Loading weak questions...</p>
                </div>
            ) : error ? (
                <div className="empty-state">
                    <p>{error}</p>

                    <button
                        onClick={() => setRefreshKey(key => key + 1)}
                        style={{
                            marginTop: '12px',
                            padding: '9px 16px',
                            border: 'none',
                            borderRadius: '8px',
                            background: '#B8A0E8',
                            color: '#211B32',
                            fontWeight: '650',
                            cursor: 'pointer'
                        }}
                    >
                        Try Again
                    </button>
                </div>
            ) : questions.length === 0 ? (
                <div className="empty-state" style={{
                    minHeight: '130px'
                }}>
                    <div className="empty-icon">✓</div>
                    <p>No weak questions due!</p>
                    <span>
                        Questions marked weak will appear here when their revisit date arrives.
                    </span>
                </div>
            ) : (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '13px'
                }}>
                    {questions.map((question, index) => (
                        <div
                            key={question._id}
                            style={{
                                padding: '18px',
                                borderRadius: '12px',
                                background: 'rgba(255,255,255,0.035)',
                                border: '1px solid rgba(184,160,232,0.13)'
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '10px',
                                flexWrap: 'wrap',
                                marginBottom: '12px'
                            }}>
                                <span style={{
                                    color: '#B8A0E8',
                                    fontSize: '12px',
                                    fontWeight: '700'
                                }}>
                                    QUESTION {index + 1}
                                </span>

                                <span style={{
                                    padding: '6px 10px',
                                    borderRadius: '8px',
                                    background: question.revisitStage === 'first'
                                        ? 'rgba(230,190,130,0.12)'
                                        : 'rgba(168,216,203,0.1)',
                                    color: question.revisitStage === 'first'
                                        ? '#E6BE82'
                                        : '#A8D8CB',
                                    fontSize: '12px',
                                    fontWeight: '650'
                                }}>
                                    {question.revisitStage === 'first'
                                        ? 'First Revisit'
                                        : 'Second Revisit'}
                                </span>
                            </div>

                            <h3 style={{
                                color: '#F0EAF7',
                                fontSize: '17px',
                                margin: '0 0 10px'
                            }}>
                                {question.title}
                            </h3>

                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '14px',
                                color: '#BDB2CE',
                                fontSize: '13px',
                                marginBottom: '13px'
                            }}>
                                <span>Topic: {question.topic}</span>
                                <span>Difficulty: {question.difficulty}</span>
                                <span>Due: {formatDate(question.revisitOn)}</span>
                            </div>

                            {question.link && (
                                <p style={{ margin: '0 0 13px' }}>
                                    <a
                                        href={question.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            color: '#B8A0E8',
                                            fontSize: '13px'
                                        }}
                                    >
                                        Open Question ↗
                                    </a>
                                </p>
                            )}

                            {question.notes && (
                                <p style={{
                                    color: '#C9BED8',
                                    fontSize: '13px',
                                    lineHeight: '1.6',
                                    margin: '0 0 14px'
                                }}>
                                    {question.notes}
                                </p>
                            )}

                            <button
                                onClick={() => completeRevisit(question)}
                                disabled={updatingId === question._id}
                                style={{
                                    padding: '10px 15px',
                                    border: 'none',
                                    borderRadius: '8px',
                                    background: '#B8A0E8',
                                    color: '#211B32',
                                    fontWeight: '650',
                                    cursor: updatingId === question._id
                                        ? 'not-allowed'
                                        : 'pointer',
                                    opacity: updatingId === question._id ? 0.6 : 1
                                }}
                            >
                                {updatingId === question._id
                                    ? 'Updating...'
                                    : 'Complete Revisit'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}

export default RevisitQueue
