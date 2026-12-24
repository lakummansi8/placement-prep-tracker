
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import API from '../api/axios'
import Navbar from '../components/Navbar'

const formatTime = (totalSeconds = 0) => {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    return `${minutes}m ${String(seconds).padStart(2, '0')}s`
}

function SessionReport() {
    const { sessionId } = useParams()

    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const primaryButton = {
        padding: '12px 22px',
        borderRadius: '10px',
        background: 'linear-gradient(135deg, #A98BE0, #8065BC)',
        color: '#FFFFFF',
        fontSize: '13px',
        fontWeight: '700',
        border: 'none',
        boxShadow: '0 5px 18px rgba(169,139,224,0.2)',
        cursor: 'pointer'
    }

    useEffect(() => {
        const fetchSession = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await API.get(`/mock-sessions/${sessionId}`)
                setSession(response.data?.session || null)
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Failed to load mock interview report.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchSession()
    }, [sessionId])

    const answers = session?.answers || []

    const averageRating = answers.length
        ? answers.reduce(
            (total, item) => total + (Number(item.selfRating) || 0),
            0
        ) / answers.length
        : 0

    const totalSeconds = answers.reduce(
        (total, item) => total + (Number(item.seconds) || 0),
        0
    )

    const weakAnswers = answers.filter(
        item => item.selfRating <= 2
    )

    const getRatingColor = (rating) => {
        if (rating <= 2) return '#F28B9D'
        if (rating === 3) return '#F4C66A'
        return '#A8D8CB'
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div style={{ maxWidth: '950px', margin: '0 auto' }}>

                    <div style={{ marginBottom: '25px' }}>
                        <Link
                            to="/companies"
                            style={{
                                color: '#B8A0E8',
                                textDecoration: 'none',
                                fontSize: '13px'
                            }}
                        >
                            ← Back to Companies
                        </Link>

                        <p className="dashboard-eyebrow" style={{ marginTop: '20px' }}>
                            PERFORMANCE REVIEW
                        </p>

                        <h1 style={{
                            color: '#F0EAF7',
                            fontSize: '30px',
                            margin: '8px 0'
                        }}>
                            Mock Interview Report
                        </h1>

                        <p style={{
                            color: '#BDB0D0',
                            fontSize: '14px',
                            margin: 0
                        }}>
                            Review your performance and identify areas to improve.
                        </p>
                    </div>

                    {loading && (
                        <section className="aurora-panel" style={{ padding: '25px' }}>
                            <p className="aurora-loading">Loading session report...</p>
                        </section>
                    )}

                    {!loading && error && (
                        <section className="aurora-panel" style={{ padding: '25px' }}>
                            <p className="dashboard-error">{error}</p>
                        </section>
                    )}

                    {!loading && !error && !session && (
                        <section className="aurora-panel" style={{ padding: '25px' }}>
                            <p style={{ color: '#BDB0D0' }}>
                                No session report was found.
                            </p>
                        </section>
                    )}

                    {!loading && !error && session && (
                        <>
                            <section
                                className="aurora-panel"
                                style={{
                                    padding: '22px',
                                    borderRadius: '15px',
                                    marginBottom: '20px'
                                }}
                            >
                                <p className="dashboard-eyebrow">COMPANY</p>

                                <h2 style={{
                                    color: '#F0EAF7',
                                    margin: '7px 0'
                                }}>
                                    {session.companyId?.name || 'Company'}
                                </h2>

                                <p style={{
                                    color: '#BDB0D0',
                                    fontSize: '13px',
                                    margin: 0
                                }}>
                                    {session.companyId?.role || 'Interview practice'}
                                </p>
                            </section>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: '14px',
                                marginBottom: '20px'
                            }}>
                                <div className="aurora-panel" style={{ padding: '20px' }}>
                                    <p style={{
                                        color: '#BDB0D0',
                                        fontSize: '12px',
                                        margin: '0 0 8px'
                                    }}>
                                        QUESTIONS ANSWERED
                                    </p>

                                    <strong style={{
                                        color: '#B8A0E8',
                                        fontSize: '27px'
                                    }}>
                                        {answers.length}
                                    </strong>
                                </div>

                                <div className="aurora-panel" style={{ padding: '20px' }}>
                                    <p style={{
                                        color: '#BDB0D0',
                                        fontSize: '12px',
                                        margin: '0 0 8px'
                                    }}>
                                        AVERAGE RATING
                                    </p>

                                    <strong style={{
                                        color: '#A8D8CB',
                                        fontSize: '27px'
                                    }}>
                                        {averageRating.toFixed(1)} / 5
                                    </strong>
                                </div>

                                <div className="aurora-panel" style={{ padding: '20px' }}>
                                    <p style={{
                                        color: '#BDB0D0',
                                        fontSize: '12px',
                                        margin: '0 0 8px'
                                    }}>
                                        TOTAL TIME
                                    </p>

                                    <strong style={{
                                        color: '#91BEEB',
                                        fontSize: '27px'
                                    }}>
                                        {formatTime(totalSeconds)}
                                    </strong>
                                </div>

                                <div className="aurora-panel" style={{ padding: '20px' }}>
                                    <p style={{
                                        color: '#BDB0D0',
                                        fontSize: '12px',
                                        margin: '0 0 8px'
                                    }}>
                                        NEEDS IMPROVEMENT
                                    </p>

                                    <strong style={{
                                        color: '#F28B9D',
                                        fontSize: '27px'
                                    }}>
                                        {weakAnswers.length}
                                    </strong>
                                </div>
                            </div>

                            <section
                                className="aurora-panel"
                                style={{
                                    padding: '22px',
                                    borderRadius: '15px',
                                    marginBottom: '20px'
                                }}
                            >
                                <p className="dashboard-eyebrow">YOUR PERFORMANCE</p>

                                <h2 style={{
                                    color: '#F0EAF7',
                                    margin: '7px 0 18px'
                                }}>
                                    Answer Review
                                </h2>

                                {answers.length === 0 ? (
                                    <p style={{ color: '#BDB0D0' }}>
                                        This session does not contain any answers.
                                    </p>
                                ) : (
                                    <div style={{
                                        display: 'grid',
                                        gap: '15px'
                                    }}>
                                        {answers.map((item, index) => (
                                            <article
                                                key={item._id || item.questionId?._id || index}
                                                style={{
                                                    padding: '17px',
                                                    borderRadius: '12px',
                                                    border: '1px solid rgba(184,160,232,0.17)',
                                                    background: 'rgba(184,160,232,0.045)'
                                                }}
                                            >
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    flexWrap: 'wrap',
                                                    gap: '10px',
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
                                                        color: '#91BEEB',
                                                        fontSize: '11px',
                                                        textTransform: 'uppercase',
                                                        fontWeight: '700'
                                                    }}>
                                                        {item.questionId?.type || 'Interview'}
                                                    </span>
                                                </div>

                                                <h3 style={{
                                                    color: '#F0EAF7',
                                                    fontSize: '15px',
                                                    lineHeight: 1.5,
                                                    margin: '0 0 13px'
                                                }}>
                                                    {item.questionId?.question || 'Question unavailable'}
                                                </h3>

                                                <p style={{
                                                    color: '#BDB0D0',
                                                    fontSize: '11px',
                                                    fontWeight: '700',
                                                    marginBottom: '6px'
                                                }}>
                                                    YOUR ANSWER
                                                </p>

                                                <p style={{
                                                    color: '#E2D9EC',
                                                    fontSize: '13px',
                                                    lineHeight: 1.7,
                                                    whiteSpace: 'pre-wrap',
                                                    margin: '0 0 15px'
                                                }}>
                                                    {item.answer}
                                                </p>

                                                <div style={{
                                                    display: 'flex',
                                                    flexWrap: 'wrap',
                                                    gap: '18px',
                                                    borderTop: '1px solid rgba(184,160,232,0.13)',
                                                    paddingTop: '12px'
                                                }}>
                                                    <span style={{
                                                        color: '#BDB0D0',
                                                        fontSize: '12px'
                                                    }}>
                                                        Time: <strong style={{ color: '#91BEEB' }}>
                                                            {formatTime(item.seconds)}
                                                        </strong>
                                                    </span>

                                                    <span style={{
                                                        color: '#BDB0D0',
                                                        fontSize: '12px'
                                                    }}>
                                                        Rating: <strong style={{
                                                            color: getRatingColor(item.selfRating)
                                                        }}>
                                                            {item.selfRating} / 5
                                                        </strong>
                                                    </span>
                                                </div>

                                                {item.questionId?.sampleAnswer && (
                                                    <details style={{ marginTop: '15px' }}>
                                                        <summary style={{
                                                            color: '#D5A5CB',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            fontWeight: '600'
                                                        }}>
                                                            View saved sample answer
                                                        </summary>

                                                        <p style={{
                                                            color: '#BDB0D0',
                                                            fontSize: '13px',
                                                            lineHeight: 1.7,
                                                            whiteSpace: 'pre-wrap'
                                                        }}>
                                                            {item.questionId.sampleAnswer}
                                                        </p>
                                                    </details>
                                                )}
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section
                                className="aurora-panel"
                                style={{
                                    padding: '22px',
                                    borderRadius: '15px',
                                    marginBottom: '20px'
                                }}
                            >
                                <p className="dashboard-eyebrow">NEXT STEPS</p>

                                <h2 style={{
                                    color: '#F0EAF7',
                                    margin: '7px 0 12px'
                                }}>
                                    Areas to Improve
                                </h2>

                                {weakAnswers.length === 0 ? (
                                    <p style={{
                                        color: '#A8D8CB',
                                        fontSize: '13px',
                                        lineHeight: 1.7
                                    }}>
                                        You did not rate any answer below 3. Keep practising and aim for more detailed, confident answers.
                                    </p>
                                ) : (
                                    <>
                                        <p style={{
                                            color: '#BDB0D0',
                                            fontSize: '13px',
                                            lineHeight: 1.7
                                        }}>
                                            Review these questions again. You rated them 1 or 2 out of 5.
                                        </p>

                                        {weakAnswers.map((item, index) => (
                                            <div
                                                key={item._id || item.questionId?._id || index}
                                                style={{
                                                    padding: '12px',
                                                    marginTop: '10px',
                                                    borderRadius: '9px',
                                                    background: 'rgba(242,139,157,0.07)',
                                                    border: '1px solid rgba(242,139,157,0.17)'
                                                }}
                                            >
                                                <p style={{
                                                    color: '#F0EAF7',
                                                    fontSize: '13px',
                                                    margin: '0 0 5px'
                                                }}>
                                                    {item.questionId?.question || 'Question unavailable'}
                                                </p>

                                                <span style={{
                                                    color: '#F28B9D',
                                                    fontSize: '11px'
                                                }}>
                                                    Your rating: {item.selfRating}/5
                                                </span>
                                            </div>
                                        ))}
                                    </>
                                )}
                            </section>

                            <Link
                                to={`/companies/${session.companyId?._id || ''}/mock-interview`}
                                style={{
                                    display: 'inline-block',
                                    ...primaryButton,
                                    textDecoration: 'none'
                                }}
                            >
                                Practise Again
                            </Link>
                        </>
                    )}
                </div>
            </main>
        </div>
    )
}

export default SessionReport
