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
            padding: '28px',
            margin: '20px 0 4px',
            borderRadius: '16px',
            background: 'linear-gradient(145deg, rgba(65,52,91,0.96), rgba(42,34,62,0.98))',
            border: '1px solid rgba(184,160,232,0.48)',
            boxShadow: '0 0 24px rgba(184,160,232,0.13), 0 12px 30px rgba(0,0,0,0.2)'
        }}>

            {/* Heading */}

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px',
                flexWrap: 'wrap',
                marginBottom: '28px'
            }}>

                <div>

                    <p className="panel-eyebrow">
                        SMART REVISION
                    </p>

                    <h2 style={{
                        color: '#F1ECF8',
                        fontSize: '22px',
                        margin: '10px 0 0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>

                        <svg
                            width="23"
                            height="23"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#C9B5FF"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 3v3" />
                            <path d="M12 18v3" />
                            <path d="M3 12h3" />
                            <path d="M18 12h3" />
                            <path d="m5.64 5.64 2.12 2.12" />
                            <path d="m16.24 16.24 2.12 2.12" />
                            <path d="m5.64 18.36 2.12-2.12" />
                            <path d="m16.24 7.76 2.12-2.12" />
                            <circle cx="12" cy="12" r="4" />
                        </svg>

                        Weak Question Revisit

                    </h2>

                    <p style={{
                        color: '#D0C4E3',
                        fontSize: '13px',
                        margin: '8px 0 0'
                    }}>
                        Revisit weak questions after 3 days and then after 7 days.
                    </p>

                </div>

                <span style={{
                    padding: '10px 16px',
                    borderRadius: '9px',
                    background: 'rgba(184,160,232,0.17)',
                    border: '1px solid rgba(184,160,232,0.4)',
                    color: '#D8C7FF',
                    fontSize: '13px',
                    fontWeight: '700'
                }}>
                    {questions.length} Due
                </span>

            </div>

            {/* Loading */}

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
                            marginTop: '14px',
                            padding: '10px 18px',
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
                    minHeight: '140px'
                }}>

                    <svg
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#A8D8CB"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M20 6 9 17l-5-5" />
                        <circle cx="12" cy="12" r="10" />
                    </svg>

                    <p>No weak questions due!</p>

                    <span>
                        Questions marked weak will appear here when their revisit date arrives.
                    </span>

                </div>

            ) : (

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '18px'
                }}>

                    {questions.map((question, index) => (

                        <div
                            key={question._id}
                            style={{
                                padding: '24px',
                                borderRadius: '13px',
                                background: 'rgba(255,255,255,0.055)',
                                border: '1px solid rgba(184,160,232,0.25)',
                                boxShadow: '0 4px 14px rgba(0,0,0,0.10)'
                            }}
                        >

                            {/* Question information */}

                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap',
                                marginBottom: '17px'
                            }}>

                                <span style={{
                                    color: '#C9B5FF',
                                    fontSize: '12px',
                                    fontWeight: '700'
                                }}>
                                    QUESTION {index + 1}
                                </span>

                                <span style={{
                                    padding: '7px 12px',
                                    borderRadius: '8px',
                                    background: question.revisitStage === 'first'
                                        ? 'rgba(230,190,130,0.14)'
                                        : 'rgba(168,216,203,0.13)',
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
                                color: '#F1ECF8',
                                fontSize: '18px',
                                margin: '0 0 14px'
                            }}>
                                {question.title}
                            </h3>

                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '12px 22px',
                                color: '#D0C4E3',
                                fontSize: '13px',
                                marginBottom: '17px'
                            }}>

                                <span>Topic: {question.topic}</span>

                                <span>Difficulty: {question.difficulty}</span>

                                <span>Due: {formatDate(question.revisitOn)}</span>

                            </div>

                            {question.link && (

                                <p style={{
                                    margin: '0 0 16px'
                                }}>

                                    <a
                                        href={question.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            color: '#C9B5FF',
                                            fontSize: '13px',
                                            fontWeight: '600'
                                        }}
                                    >
                                        Open Question ↗
                                    </a>

                                </p>

                            )}

                            {question.notes && (

                                <p style={{
                                    color: '#D0C4E3',
                                    fontSize: '13px',
                                    lineHeight: '1.7',
                                    margin: '0 0 20px'
                                }}>
                                    {question.notes}
                                </p>

                            )}

                            {/* Complete Revisit */}

                            <button
                                onClick={() => completeRevisit(question)}
                                disabled={updatingId === question._id}
                                style={{
                                    padding: '11px 19px',
                                    border: 'none',
                                    borderRadius: '8px',
                                    background: '#B8A0E8',
                                    color: '#211B32',
                                    fontWeight: '700',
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