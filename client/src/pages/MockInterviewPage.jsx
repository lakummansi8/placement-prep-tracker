import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import AnswerTimer from '../components/AnswerTimer'
import ContinueDraftBanner from '../components/ContinueDraftBanner'
import DraftSavedLabel from '../components/DraftSavedLabel'

const initialQuestionForm = {
    question: '',
    type: 'technical',
    sampleAnswer: ''
}

const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid rgba(184,160,232,0.25)',
    background: 'rgba(255,255,255,0.045)',
    color: '#F0EAF7',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box'
}

const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    color: '#D5C9E8',
    fontSize: '13px',
    fontWeight: '600'
}

const primaryButton = {
    padding: '11px 18px',
    border: 'none',
    borderRadius: '9px',
    background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
    color: '#211B32',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer'
}

const secondaryButton = {
    padding: '10px 16px',
    border: '1px solid rgba(184,160,232,0.3)',
    borderRadius: '9px',
    background: 'rgba(184,160,232,0.08)',
    color: '#D8C8F2',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer'
}

function MockInterviewPage() {
    const { companyId } = useParams()
    const navigate = useNavigate()

    const [company, setCompany] = useState(null)
    const [questions, setQuestions] = useState([])
    const [currentIndex, setCurrentIndex] = useState(0)

    const [answer, setAnswer] = useState('')
    const [selfRating, setSelfRating] = useState(3)
    const [seconds, setSeconds] = useState(0)
    const [savedAnswers, setSavedAnswers] = useState([])

    const [questionForm, setQuestionForm] = useState(initialQuestionForm)
    const [showQuestionForm, setShowQuestionForm] = useState(false)

    const [loading, setLoading] = useState(true)
    const [savingQuestion, setSavingQuestion] = useState(false)
    const [savingSession, setSavingSession] = useState(false)
    const [error, setError] = useState('')
    const [timerKey, setTimerKey] = useState(0)

    // Add Interview Question draft states
    const [questionDraft, setQuestionDraft] = useState(null)
    const [showQuestionDraftBanner, setShowQuestionDraftBanner] = useState(false)
    const [questionDraftChecked, setQuestionDraftChecked] = useState(false)
    const [questionDraftStatus, setQuestionDraftStatus] = useState('')

    const fetchData = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const [companyResponse, questionResponse] = await Promise.all([
                API.get('/companies'),
                API.get(`/companies/${companyId}/questions`)
            ])

            const companies = Array.isArray(companyResponse.data)
                ? companyResponse.data
                : []

            const selectedCompany = companies.find(
                item => item._id === companyId
            )

            if (!selectedCompany) {
                throw new Error(
                    'Company not found or you do not have access to it.'
                )
            }

            setCompany(selectedCompany)

            setQuestions(
                Array.isArray(questionResponse.data?.questions)
                    ? questionResponse.data.questions
                    : []
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Failed to load interview questions.'
            )
        } finally {
            setLoading(false)
        }
    }, [companyId])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    // Load saved Add Interview Question draft
    useEffect(() => {
        let cancelled = false

        const loadQuestionDraft = async () => {
            try {
                const response = await API.get(
                    '/drafts/mock-interview-question'
                )

                if (cancelled) return

                const draft = response.data?.draft?.data

                // Only show a draft belonging to this company
                if (draft && draft.companyId === companyId) {
                    setQuestionDraft(
                        draft.questionForm || initialQuestionForm
                    )
                }
            } catch (err) {
                console.error(
                    'Unable to load interview question draft:',
                    err
                )
            } finally {
                if (!cancelled) {
                    setQuestionDraftChecked(true)
                }
            }
        }

        loadQuestionDraft()

        return () => {
            cancelled = true
        }
    }, [companyId])

    // Automatically save the Add Interview Question form
    useEffect(() => {
        const hasQuestionContent = (
            questionForm.question.trim() ||
            questionForm.sampleAnswer.trim()
        )

        if (
            !showQuestionForm ||
            !questionDraftChecked ||
            showQuestionDraftBanner ||
            !hasQuestionContent ||
            savingQuestion
        ) {
            return
        }

        setQuestionDraftStatus('saving')

        const timer = setTimeout(async () => {
            try {
                await API.put('/drafts/mock-interview-question', {
                    data: {
                        companyId,
                        questionForm
                    }
                })

                setQuestionDraftStatus('saved')
            } catch (err) {
                console.error(
                    'Unable to save interview question draft:',
                    err
                )

                setQuestionDraftStatus('error')
            }
        }, 1000)

        return () => clearTimeout(timer)
    }, [
        questionForm,
        companyId,
        showQuestionForm,
        questionDraftChecked,
        showQuestionDraftBanner,
        savingQuestion
    ])

    const currentQuestion = questions[currentIndex]

    // Open or close the Add Interview Question form
    const handleToggleQuestionForm = () => {
        if (showQuestionForm) {
            setShowQuestionForm(false)
            return
        }

        setShowQuestionForm(true)

        if (questionDraft) {
            setShowQuestionDraftBanner(true)
        }
    }

    // Continue the saved question form draft
    const handleContinueQuestionDraft = () => {
        if (!questionDraft) return

        setQuestionForm({
            ...initialQuestionForm,
            ...questionDraft
        })

        setShowQuestionDraftBanner(false)
        setQuestionDraft(null)
        setQuestionDraftStatus('saved')
    }

    // Discard the saved question form draft
    const handleDiscardQuestionDraft = async () => {
        try {
            await API.delete('/drafts/mock-interview-question')

            setQuestionDraft(null)
            setShowQuestionDraftBanner(false)
            setQuestionForm(initialQuestionForm)
            setQuestionDraftStatus('')

            toast.success('Interview question draft discarded.')
        } catch (err) {
            console.error('Unable to discard question draft:', err)
            toast.error('Unable to discard interview question draft.')
        }
    }

    const handleAddQuestion = async (e) => {
        e.preventDefault()

        try {
            setSavingQuestion(true)

            const response = await API.post(
                `/companies/${companyId}/questions`,
                questionForm
            )

            const newQuestion = response.data?.question

            if (newQuestion) {
                setQuestions(previous => [...previous, newQuestion])
            }

            // Delete the draft after the question is successfully added
            try {
                await API.delete('/drafts/mock-interview-question')
            } catch (draftError) {
                console.error(
                    'Question added, but draft could not be deleted:',
                    draftError
                )
            }

            setQuestionForm(initialQuestionForm)
            setQuestionDraft(null)
            setShowQuestionDraftBanner(false)
            setQuestionDraftStatus('')
            setShowQuestionForm(false)

            toast.success('Interview question added!')
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to add interview question.'
            )
        } finally {
            setSavingQuestion(false)
        }
    }

    const handleSaveAnswer = () => {
        if (!currentQuestion) return

        if (!answer.trim()) {
            toast.error('Please write your answer before continuing.')
            return
        }

        const updatedAnswers = [
            ...savedAnswers.filter(
                item => item.questionId !== currentQuestion._id
            ),
            {
                questionId: currentQuestion._id,
                answer: answer.trim(),
                seconds,
                selfRating
            }
        ]

        setSavedAnswers(updatedAnswers)

        if (currentIndex < questions.length - 1) {
            setCurrentIndex(previous => previous + 1)
            setAnswer('')
            setSelfRating(3)
            setSeconds(0)
            setTimerKey(previous => previous + 1)

            toast.success('Answer saved. Next question!')
        } else {
            toast.success(
                'All answers saved. You can finish your session now.'
            )
        }
    }

    const handlePrevious = () => {
        if (currentIndex === 0) return

        const previousIndex = currentIndex - 1
        const previousQuestion = questions[previousIndex]

        const previousAnswer = savedAnswers.find(
            item => item.questionId === previousQuestion._id
        )

        setCurrentIndex(previousIndex)
        setAnswer(previousAnswer?.answer || '')
        setSelfRating(previousAnswer?.selfRating || 3)
        setSeconds(previousAnswer?.seconds || 0)
        setTimerKey(previous => previous + 1)
    }

    const handleNext = () => {
        if (currentIndex >= questions.length - 1) return

        const nextIndex = currentIndex + 1
        const nextQuestion = questions[nextIndex]

        const nextAnswer = savedAnswers.find(
            item => item.questionId === nextQuestion._id
        )

        setCurrentIndex(nextIndex)
        setAnswer(nextAnswer?.answer || '')
        setSelfRating(nextAnswer?.selfRating || 3)
        setSeconds(nextAnswer?.seconds || 0)
        setTimerKey(previous => previous + 1)
    }

    const handleFinishSession = async () => {
        const currentDraft = answer.trim() && currentQuestion
            ? {
                questionId: currentQuestion._id,
                answer: answer.trim(),
                seconds,
                selfRating
            }
            : null

        const finalAnswers = currentDraft
            ? [
                ...savedAnswers.filter(
                    item => item.questionId !== currentDraft.questionId
                ),
                currentDraft
            ]
            : savedAnswers

        if (finalAnswers.length === 0) {
            toast.error('Answer at least one question before finishing.')
            return
        }

        try {
            setSavingSession(true)

            const response = await API.post('/mock-sessions', {
                companyId,
                answers: finalAnswers
            })

            const sessionId = response.data?.session?._id

            if (!sessionId) {
                throw new Error(
                    'Session was saved, but its ID was not returned.'
                )
            }

            toast.success('Mock interview completed!')

            navigate(`/mock-sessions/${sessionId}`)
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                err.message ||
                'Failed to save mock interview.'
            )
        } finally {
            setSavingSession(false)
        }
    }

    const ratingOptions = [1, 2, 3, 4, 5]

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

                        <p
                            className="dashboard-eyebrow"
                            style={{ marginTop: '20px' }}
                        >
                            INTERVIEW PREPARATION
                        </p>

                        <h1 style={{
                            fontSize: '30px',
                            fontWeight: '700',
                            color: '#F0EAF7',
                            margin: '8px 0'
                        }}>
                            Mock Interview Practice
                        </h1>

                        <p style={{
                            color: '#BDB0D0',
                            fontSize: '14px',
                            margin: 0
                        }}>
                            Practise interview questions and evaluate your answers.
                        </p>
                    </div>

                    {loading && (
                        <section
                            className="aurora-panel"
                            style={{ padding: '25px' }}
                        >
                            <p className="aurora-loading">
                                Loading interview questions...
                            </p>
                        </section>
                    )}

                    {!loading && error && (
                        <section
                            className="aurora-panel"
                            style={{ padding: '25px' }}
                        >
                            <p className="dashboard-error">{error}</p>

                            <button
                                type="button"
                                onClick={fetchData}
                                style={{
                                    ...primaryButton,
                                    marginTop: '12px'
                                }}
                            >
                                Try Again
                            </button>
                        </section>
                    )}

                    {!loading && !error && company && (
                        <>
                            <section
                                className="aurora-panel"
                                style={{
                                    padding: '20px',
                                    marginBottom: '20px',
                                    borderRadius: '15px'
                                }}
                            >
                                <p className="dashboard-eyebrow">
                                    SELECTED COMPANY
                                </p>

                                <h2 style={{
                                    color: '#F0EAF7',
                                    margin: '7px 0'
                                }}>
                                    {company.name}
                                </h2>

                                <p style={{
                                    color: '#BDB0D0',
                                    margin: 0,
                                    fontSize: '13px'
                                }}>
                                    {company.role}
                                </p>
                            </section>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px',
                                marginBottom: '18px'
                            }}>
                                <div>
                                    <h2 style={{
                                        color: '#F0EAF7',
                                        fontSize: '19px',
                                        margin: 0
                                    }}>
                                        Interview Questions
                                    </h2>

                                    <p style={{
                                        color: '#BDB0D0',
                                        fontSize: '12px',
                                        margin: '5px 0 0'
                                    }}>
                                        {questions.length} questions available · {savedAnswers.length} answered
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleToggleQuestionForm}
                                    style={secondaryButton}
                                >
                                    {showQuestionForm
                                        ? 'Close Form'
                                        : '+ Add Question'}
                                </button>
                            </div>

                            {showQuestionForm && (
                                <section
                                    className="aurora-panel"
                                    style={{
                                        padding: '22px',
                                        marginBottom: '20px',
                                        borderRadius: '14px'
                                    }}
                                >
                                    <h3 style={{
                                        color: '#F0EAF7',
                                        marginTop: 0
                                    }}>
                                        Add Interview Question
                                    </h3>

                                    {showQuestionDraftBanner && (
                                        <ContinueDraftBanner
                                            onContinue={handleContinueQuestionDraft}
                                            onDiscard={handleDiscardQuestionDraft}
                                        />
                                    )}

                                    <div style={{ marginBottom: '12px' }}>
                                        <DraftSavedLabel
                                            status={questionDraftStatus}
                                        />
                                    </div>

                                    <form onSubmit={handleAddQuestion}>
                                        <div style={{ marginBottom: '15px' }}>
                                            <label style={labelStyle}>
                                                Question
                                            </label>

                                            <textarea
                                                style={{
                                                    ...inputStyle,
                                                    minHeight: '85px',
                                                    resize: 'vertical'
                                                }}
                                                value={questionForm.question}
                                                onChange={e => setQuestionForm({
                                                    ...questionForm,
                                                    question: e.target.value
                                                })}
                                                placeholder="Enter the interview question"
                                                maxLength={2000}
                                                required
                                            />
                                        </div>

                                        <div style={{ marginBottom: '15px' }}>
                                            <label style={labelStyle}>
                                                Question Type
                                            </label>

                                            <select
                                                style={{
                                                    ...inputStyle,
                                                    colorScheme: 'dark'
                                                }}
                                                value={questionForm.type}
                                                onChange={e => setQuestionForm({
                                                    ...questionForm,
                                                    type: e.target.value
                                                })}
                                            >
                                                <option value="technical">
                                                    Technical
                                                </option>

                                                <option value="hr">
                                                    HR
                                                </option>
                                            </select>
                                        </div>

                                        <div style={{ marginBottom: '18px' }}>
                                            <label style={labelStyle}>
                                                Sample Answer (Optional)
                                            </label>

                                            <textarea
                                                style={{
                                                    ...inputStyle,
                                                    minHeight: '75px',
                                                    resize: 'vertical'
                                                }}
                                                value={questionForm.sampleAnswer}
                                                onChange={e => setQuestionForm({
                                                    ...questionForm,
                                                    sampleAnswer: e.target.value
                                                })}
                                                placeholder="Add a sample answer for future reference"
                                                maxLength={10000}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={savingQuestion}
                                            style={{
                                                ...primaryButton,
                                                opacity: savingQuestion ? 0.65 : 1
                                            }}
                                        >
                                            {savingQuestion
                                                ? 'Adding...'
                                                : 'Save Question'}
                                        </button>
                                    </form>
                                </section>
                            )}

                            {questions.length === 0 ? (
                                <section
                                    className="aurora-panel"
                                    style={{
                                        padding: '35px 22px',
                                        textAlign: 'center',
                                        borderRadius: '15px'
                                    }}
                                >
                                    <h3 style={{ color: '#F0EAF7' }}>
                                        No interview questions yet
                                    </h3>

                                    <p style={{
                                        color: '#BDB0D0',
                                        fontSize: '13px'
                                    }}>
                                        Add HR or technical questions to start your mock interview.
                                    </p>
                                </section>
                            ) : (
                                <>
                                    <section
                                        className="aurora-panel"
                                        style={{
                                            padding: '23px',
                                            borderRadius: '15px'
                                        }}
                                    >
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            gap: '10px',
                                            marginBottom: '18px'
                                        }}>
                                            <span style={{
                                                color: '#B8A0E8',
                                                fontSize: '12px',
                                                fontWeight: '700'
                                            }}>
                                                QUESTION {currentIndex + 1} OF {questions.length}
                                            </span>

                                            <span style={{
                                                padding: '5px 10px',
                                                borderRadius: '20px',
                                                background: currentQuestion?.type === 'hr'
                                                    ? 'rgba(213,165,203,0.12)'
                                                    : 'rgba(145,190,235,0.12)',
                                                color: currentQuestion?.type === 'hr'
                                                    ? '#DDAFCB'
                                                    : '#91BEEB',
                                                fontSize: '11px',
                                                fontWeight: '700',
                                                textTransform: 'uppercase'
                                            }}>
                                                {currentQuestion?.type}
                                            </span>
                                        </div>

                                        <h2 style={{
                                            color: '#F0EAF7',
                                            fontSize: '20px',
                                            lineHeight: 1.5,
                                            margin: '0 0 22px'
                                        }}>
                                            {currentQuestion?.question}
                                        </h2>

                                        <AnswerTimer
                                            resetKey={timerKey}
                                            onTimeChange={setSeconds}
                                        />

                                        <div style={{ marginTop: '22px' }}>
                                            <label style={labelStyle}>
                                                Your Answer
                                            </label>

                                            <textarea
                                                value={answer}
                                                onChange={e => setAnswer(e.target.value)}
                                                placeholder="Write your answer here..."
                                                maxLength={20000}
                                                style={{
                                                    ...inputStyle,
                                                    minHeight: '180px',
                                                    resize: 'vertical',
                                                    lineHeight: 1.6
                                                }}
                                            />
                                        </div>

                                        <div style={{ marginTop: '20px' }}>
                                            <label style={labelStyle}>
                                                Rate Your Answer
                                            </label>

                                            <div style={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: '8px'
                                            }}>
                                                {ratingOptions.map(rating => (
                                                    <button
                                                        key={rating}
                                                        type="button"
                                                        onClick={() => setSelfRating(rating)}
                                                        style={{
                                                            minWidth: '42px',
                                                            padding: '9px',
                                                            borderRadius: '9px',
                                                            border: selfRating === rating
                                                                ? '1px solid #B8A0E8'
                                                                : '1px solid rgba(184,160,232,0.25)',
                                                            background: selfRating === rating
                                                                ? 'rgba(184,160,232,0.22)'
                                                                : 'rgba(255,255,255,0.04)',
                                                            color: selfRating === rating
                                                                ? '#E2D5FF'
                                                                : '#BDB0D0',
                                                            cursor: 'pointer',
                                                            fontWeight: '700'
                                                        }}
                                                    >
                                                        {rating}
                                                    </button>
                                                ))}
                                            </div>

                                            <p style={{
                                                color: '#8F829F',
                                                fontSize: '11px',
                                                marginTop: '8px'
                                            }}>
                                                1 = Poor · 2 = Needs improvement · 3 = Average · 4 = Good · 5 = Excellent
                                            </p>
                                        </div>

                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            flexWrap: 'wrap',
                                            gap: '10px',
                                            marginTop: '25px'
                                        }}>
                                            <button
                                                type="button"
                                                onClick={handlePrevious}
                                                disabled={currentIndex === 0}
                                                style={{
                                                    ...secondaryButton,
                                                    opacity: currentIndex === 0 ? 0.4 : 1,
                                                    cursor: currentIndex === 0
                                                        ? 'not-allowed'
                                                        : 'pointer'
                                                }}
                                            >
                                                ← Previous
                                            </button>

                                            <div style={{
                                                display: 'flex',
                                                gap: '9px',
                                                flexWrap: 'wrap'
                                            }}>
                                                {currentIndex < questions.length - 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={handleNext}
                                                        style={secondaryButton}
                                                    >
                                                        Next →
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    onClick={handleSaveAnswer}
                                                    style={primaryButton}
                                                >
                                                    Save Answer
                                                </button>
                                            </div>
                                        </div>
                                    </section>

                                    <section
                                        className="aurora-panel"
                                        style={{
                                            padding: '20px',
                                            marginTop: '18px',
                                            borderRadius: '15px'
                                        }}
                                    >
                                        <h3 style={{
                                            color: '#F0EAF7',
                                            marginTop: 0
                                        }}>
                                            Session Progress
                                        </h3>

                                        <div style={{
                                            height: '8px',
                                            background: 'rgba(184,160,232,0.12)',
                                            borderRadius: '20px',
                                            overflow: 'hidden'
                                        }}>
                                            <div style={{
                                                width: `${(savedAnswers.length / questions.length) * 100}%`,
                                                height: '100%',
                                                borderRadius: '20px',
                                                background: 'linear-gradient(90deg, #B8A0E8, #A8D8CB)',
                                                transition: 'width 0.25s ease'
                                            }} />
                                        </div>

                                        <p style={{
                                            color: '#BDB0D0',
                                            fontSize: '12px',
                                            margin: '10px 0 0'
                                        }}>
                                            {savedAnswers.length} of {questions.length} questions answered
                                        </p>

                                        <button
                                            type="button"
                                            onClick={handleFinishSession}
                                            disabled={
                                                savingSession ||
                                                (savedAnswers.length === 0 && !answer.trim())
                                            }
                                            style={{
                                                ...primaryButton,
                                                marginTop: '20px',
                                                opacity:
                                                    savingSession ||
                                                    (savedAnswers.length === 0 && !answer.trim())
                                                        ? 0.5
                                                        : 1,
                                                cursor:
                                                    savingSession ||
                                                    (savedAnswers.length === 0 && !answer.trim())
                                                        ? 'not-allowed'
                                                        : 'pointer'
                                            }}
                                        >
                                            {savingSession
                                                ? 'Saving Session...'
                                                : 'Finish Mock Interview'}
                                        </button>
                                    </section>
                                </>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    )
}

export default MockInterviewPage