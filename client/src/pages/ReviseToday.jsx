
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
            setError(
                err.response?.data?.message ||
                'Failed to load questions.'
            )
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
            setError(
                err.response?.data?.message ||
                'Failed to revise question.'
            )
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

    useEffect(() => {
        fetchQuestions()
    }, [])

    return (
        <div className="aurora-dashboard">

            <Navbar />

            <main className="dashboard-content">

                <div className="dashboard-welcome">
                    <div>
                        <p className="dashboard-eyebrow">
                            DAILY PRACTICE
                        </p>

                        <h1>Revise Today</h1>

                        <p>
                            Review your previously solved questions
                            and strengthen your coding knowledge.
                        </p>
                    </div>
                </div>

                <section className="aurora-panel">

                    <div className="panel-heading">
                        <div>
                            <p className="panel-eyebrow">
                                YOUR REVISION LIST
                            </p>

                            <h3>Questions Due Today</h3>
                        </div>

                        <span className="deadline-count">
                            {questions.length} Due
                        </span>
                    </div>

                    {loading && (
                        <div className="empty-state">
                            <p>Loading revision questions...</p>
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

                            <span>
                                No questions are due for revision today.
                            </span>
                        </div>
                    )}

                    {!loading && !error && questions.map((question, index) => {

                        const revisionCount = question.revisions?.length || 0

                        const nextInterval =
                            revisionCount === 0 ? 3 :
                            revisionCount === 1 ? 7 : 15

                        return (
                            <div
                                key={question._id}
                                style={{
                                    padding: '24px',
                                    marginTop: '20px',
                                    borderRadius: '15px',
                                    background: 'rgba(184,160,232,0.06)',
                                    border: '1px solid rgba(184,160,232,0.16)'
                                }}
                            >

                                {/* Question heading */}
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '12px',
                                    marginBottom: '18px'
                                }}>
                                    <span className="panel-eyebrow">
                                        QUESTION {String(index + 1).padStart(2, '0')}
                                    </span>

                                    <span className="difficulty-tag hard">
                                        Due Today
                                    </span>
                                </div>

                                <h3 style={{
                                    color: '#F1ECF8',
                                    fontSize: '21px',
                                    marginBottom: '12px'
                                }}>
                                    {question.title}
                                </h3>

                                {/* Topic and difficulty */}
                                <div className="due-meta">
                                    <span>{question.topic}</span>

                                    <span className={`difficulty-tag ${question.difficulty}`}>
                                        {question.difficulty}
                                    </span>
                                </div>

                                <div style={{
                                    borderTop: '1px solid rgba(184,160,232,0.15)',
                                    margin: '22px 0'
                                }} />

                                {/* Revision details */}
                                <h4 style={{
                                    color: '#D8CBEA',
                                    marginBottom: '16px'
                                }}>
                                    Revision Details
                                </h4>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                    gap: '18px'
                                }}>

                                    <div>
                                        <p className="panel-eyebrow">
                                            SOLVED ON
                                        </p>

                                        <strong>
                                            {formatDate(question.solvedOn)}
                                        </strong>
                                    </div>

                                    <div>
                                        <p className="panel-eyebrow">
                                            REVISION DUE
                                        </p>

                                        <strong>
                                            {formatDate(question.nextRevision)}
                                        </strong>
                                    </div>

                                    <div>
                                        <p className="panel-eyebrow">
                                            REVISIONS COMPLETED
                                        </p>

                                        <strong>
                                            {revisionCount}
                                        </strong>
                                    </div>

                                    <div>
                                        <p className="panel-eyebrow">
                                            NEXT INTERVAL
                                        </p>

                                        <strong>
                                            {nextInterval} days
                                        </strong>
                                    </div>

                                </div>

                                {/* Question link */}
                                {question.link && (
                                    <div style={{ marginTop: '22px' }}>
                                        <p className="panel-eyebrow">
                                            QUESTION LINK
                                        </p>

                                        <a
                                            href={question.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                color: '#C9B5F2',
                                                fontSize: '14px'
                                            }}
                                        >
                                            Open Coding Question ↗
                                        </a>
                                    </div>
                                )}

                                {/* Notes */}
                                {question.notes && (
                                    <div style={{
                                        marginTop: '20px',
                                        padding: '15px',
                                        background: 'rgba(0,0,0,0.12)',
                                        borderRadius: '10px'
                                    }}>
                                        <p className="panel-eyebrow">
                                            YOUR NOTES
                                        </p>

                                        <p style={{
                                            color: '#D5CADD',
                                            fontSize: '14px',
                                            lineHeight: '1.6',
                                            margin: '8px 0 0'
                                        }}>
                                            {question.notes}
                                        </p>
                                    </div>
                                )}

                                {/* Previous revision history */}
                                {revisionCount > 0 && (
                                    <div style={{ marginTop: '20px' }}>
                                        <p className="panel-eyebrow">
                                            REVISION HISTORY
                                        </p>

                                        <div style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '8px',
                                            marginTop: '10px'
                                        }}>
                                            {question.revisions.map((date, i) => (
                                                <span
                                                    key={i}
                                                    style={{
                                                        padding: '7px 12px',
                                                        borderRadius: '8px',
                                                        background: 'rgba(168,216,203,0.1)',
                                                        color: '#A8D8CB',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    Revision {i + 1}: {formatDate(date)}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Action */}
                                <button
                                    type="button"
                                    disabled={revisingId === question._id}
                                    onClick={() => markRevised(question._id)}
                                    style={{
                                        width: '100%',
                                        marginTop: '24px',
                                        padding: '13px',
                                        background: 'rgba(168,216,203,0.12)',
                                        color: '#A8D8CB',
                                        border: '1px solid rgba(168,216,203,0.25)',
                                        borderRadius: '10px',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        opacity: revisingId === question._id ? 0.6 : 1
                                    }}
                                >
                                    {revisingId === question._id
                                        ? 'Saving Revision...'
                                        : '✓ Mark as Revised'}
                                </button>

                            </div>
                        )
                    })}

                </section>

            </main>

        </div>
    )
}

export default ReviseToday
