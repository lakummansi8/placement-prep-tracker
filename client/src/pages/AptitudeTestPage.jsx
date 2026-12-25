
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import TopicAccuracyChart from '../components/TopicAccuracyChart'

const MINIMUM_QUESTIONS = 10

function AptitudeTestPage() {
    const [questions, setQuestions] = useState([])
    const [showQuestionBank, setShowQuestionBank] = useState(false)

    const [topic, setTopic] = useState('')
    const [questionText, setQuestionText] = useState('')
    const [options, setOptions] = useState(['', '', '', ''])
    const [correctOption, setCorrectOption] = useState('0')
    const [savingQuestion, setSavingQuestion] = useState(false)

    const [questionCount, setQuestionCount] = useState('10')
    const [duration, setDuration] = useState('10')

    const [testQuestions, setTestQuestions] = useState([])
    const [answers, setAnswers] = useState({})
    const [currentIndex, setCurrentIndex] = useState(0)

    const [secondsLeft, setSecondsLeft] = useState(0)
    const [started, setStarted] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [submissionError, setSubmissionError] = useState('')

    const submissionLock = useRef(false)
    const autoSubmitTriggered = useRef(false)

    const loadQuestions = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) setLoading(true)

            setError('')

            const response = await API.get('/aptitude')
            setQuestions(response.data.questions || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load aptitude questions. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadQuestions()
    }, [loadQuestions])

    const currentQuestion = testQuestions[currentIndex]

    const answeredCount = useMemo(() => {
        return Object.values(answers).filter(answer => answer !== '').length
    }, [answers])

    const progressPercentage = testQuestions.length
        ? Math.round((answeredCount / testQuestions.length) * 100)
        : 0

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60)
        const remainingSeconds = seconds % 60

        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
    }

    const handleOptionChange = (index, value) => {
        setOptions(previous =>
            previous.map((option, optionIndex) =>
                optionIndex === index ? value : option
            )
        )
    }

    const addOption = () => {
        if (options.length >= 6) {
            toast.error('You can add a maximum of 6 options.')
            return
        }

        setOptions(previous => [...previous, ''])
    }

    const removeOption = (index) => {
        if (options.length <= 2) {
            toast.error('A question must have at least 2 options.')
            return
        }

        const updatedOptions = options.filter(
            (_, optionIndex) => optionIndex !== index
        )

        setOptions(updatedOptions)

        const selectedIndex = Number(correctOption)

        if (selectedIndex === index) {
            setCorrectOption('0')
        } else if (selectedIndex > index) {
            setCorrectOption(String(selectedIndex - 1))
        }
    }

    const resetQuestionForm = () => {
        setTopic('')
        setQuestionText('')
        setOptions(['', '', '', ''])
        setCorrectOption('0')
    }

    const handleAddQuestion = async (event) => {
        event.preventDefault()

        const cleanTopic = topic.trim()
        const cleanQuestion = questionText.trim()
        const cleanOptions = options.map(option => option.trim())

        if (!cleanTopic || !cleanQuestion) {
            toast.error('Please enter the topic and question.')
            return
        }

        if (cleanOptions.some(option => !option)) {
            toast.error('Please fill in every option.')
            return
        }

        if (
            new Set(cleanOptions.map(option => option.toLowerCase())).size !==
            cleanOptions.length
        ) {
            toast.error('Options must be different.')
            return
        }

        const answer = cleanOptions[Number(correctOption)]

        if (!answer) {
            toast.error('Please select the correct answer.')
            return
        }

        try {
            setSavingQuestion(true)

            await API.post('/aptitude', {
                topic: cleanTopic,
                question: cleanQuestion,
                options: cleanOptions,
                answer
            })

            toast.success('Aptitude question added successfully!')

            resetQuestionForm()
            await loadQuestions(false)
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to add the question. Please try again.'
            )
        } finally {
            setSavingQuestion(false)
        }
    }

    const startTest = () => {
        if (questions.length < MINIMUM_QUESTIONS) {
            toast.error(
                `You need at least ${MINIMUM_QUESTIONS} questions to start a test. Add ${MINIMUM_QUESTIONS - questions.length} more.`
            )
            return
        }

        const count = questionCount === 'all'
            ? questions.length
            : Number(questionCount)

        if (count < MINIMUM_QUESTIONS) {
            toast.error(`A test must contain at least ${MINIMUM_QUESTIONS} questions.`)
            return
        }

        if (questions.length < count) {
            toast.error(`You need ${count - questions.length} more questions for this test.`)
            return
        }

        const selectedQuestions = questions.slice(0, count)

        setTestQuestions(selectedQuestions)

        setAnswers(
            Object.fromEntries(
                selectedQuestions.map(question => [question._id, ''])
            )
        )

        setCurrentIndex(0)
        setSecondsLeft(Number(duration) * 60)
        setResult(null)
        setSubmissionError('')
        setSubmitted(false)

        submissionLock.current = false
        autoSubmitTriggered.current = false

        setStarted(true)
    }

    const submitTest = useCallback(async (automatic = false) => {
        if (submissionLock.current || testQuestions.length === 0) {
            return
        }

        submissionLock.current = true
        setSubmitting(true)
        setSubmissionError('')

        if (automatic) {
            toast('Time is up! Submitting your test...')
        }

        try {
            const submittedAnswers = testQuestions.map(question => ({
                questionId: question._id,
                selectedAnswer: answers[question._id] || ''
            }))

            const response = await API.post('/aptitude/attempt', {
                answers: submittedAnswers
            })

            const savedResult = response.data.result || response.data
            const score = savedResult.score
            const total = savedResult.total

            setResult({
                ...savedResult,
                accuracy: savedResult.accuracy ??
                    (total > 0 ? Math.round((score / total) * 100) : 0)
            })

            setSubmitted(true)
            setStarted(false)

            toast.success('Your aptitude test has been submitted!')
        } catch (err) {
            submissionLock.current = false

            const message =
                err.response?.data?.message ||
                'Unable to submit your test. Please try again.'

            setSubmissionError(message)
            toast.error(message)
        } finally {
            setSubmitting(false)
        }
    }, [answers, testQuestions])

    const confirmSubmit = () => {
        if (submitting || submissionLock.current) return

        toast.custom(
            (t) => (
                <div style={{
                    width: 'min(390px, calc(100vw - 32px))',
                    background: '#30283F',
                    border: '1px solid rgba(184,160,232,0.3)',
                    borderRadius: '16px',
                    padding: '20px',
                    color: '#F0EAF7',
                    boxShadow: '0 16px 45px rgba(0,0,0,0.35)',
                    boxSizing: 'border-box'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '13px'
                    }}>
                        <div style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '11px',
                            background: 'rgba(184,160,232,0.16)',
                            color: '#D7C6F5',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: '20px',
                            flexShrink: 0
                        }}>
                            ?
                        </div>

                        <div>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: 700,
                                margin: '1px 0 6px'
                            }}>
                                Submit your test?
                            </h3>

                            <p style={{
                                color: '#B9AEC9',
                                fontSize: '13px',
                                lineHeight: 1.6,
                                margin: 0
                            }}>
                                Are you sure you want to submit your test?
                                You won't be able to change your answers afterwards.
                            </p>
                        </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '10px',
                        marginTop: '20px',
                        flexWrap: 'wrap'
                    }}>
                        <button
                            type="button"
                            onClick={() => toast.dismiss(t.id)}
                            style={{
                                background: '#403650',
                                color: '#F0EAF7',
                                border: '1px solid rgba(184,160,232,0.2)',
                                borderRadius: '9px',
                                padding: '10px 15px',
                                fontSize: '13px',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            Continue Test
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                toast.dismiss(t.id)
                                submitTest()
                            }}
                            style={{
                                background: 'linear-gradient(135deg, #B8A0E8, #9275CE)',
                                color: '#211B32',
                                border: 'none',
                                borderRadius: '9px',
                                padding: '10px 17px',
                                fontSize: '13px',
                                fontWeight: 700,
                                cursor: 'pointer'
                            }}
                        >
                            Confirm Submission
                        </button>
                    </div>
                </div>
            ),
            {
                duration: Infinity,
                position: 'top-center'
            }
        )
    }

    useEffect(() => {
        if (!started || submitted || submitting) return

        if (secondsLeft <= 0) {
            if (!autoSubmitTriggered.current) {
                autoSubmitTriggered.current = true
                submitTest(true)
            }

            return
        }

        const timer = setTimeout(() => {
            setSecondsLeft(previous => previous - 1)
        }, 1000)

        return () => clearTimeout(timer)
    }, [started, submitted, submitting, secondsLeft, submitTest])

    const selectAnswer = (selectedAnswer) => {
        if (!currentQuestion) return

        setAnswers(previous => ({
            ...previous,
            [currentQuestion._id]: selectedAnswer
        }))
    }

    const handleRestart = () => {
        setStarted(false)
        setSubmitted(false)
        setResult(null)
        setAnswers({})
        setTestQuestions([])
        setCurrentIndex(0)
        setSecondsLeft(0)
        setSubmissionError('')

        submissionLock.current = false
        autoSubmitTriggered.current = false

        loadQuestions()
    }

    const retrySubmission = () => {
        autoSubmitTriggered.current = false
        submitTest(true)
    }

    const styles = {
        content: {
            padding: '30px 24px 40px',
            width: '100%',
            maxWidth: '1150px',
            margin: '0 auto',
            color: '#F0EAF7',
            boxSizing: 'border-box',
            position: 'relative',
            minWidth: 0
        },
        panel: {
            background: 'rgba(48, 40, 63, 0.85)',
            border: '1px solid rgba(184, 160, 232, 0.18)',
            borderRadius: '18px',
            padding: '25px',
            marginBottom: '22px',
            minWidth: 0,
            boxSizing: 'border-box'
        },
        heading: {
            fontSize: '25px',
            fontWeight: 700,
            marginBottom: '10px'
        },
        muted: {
            color: '#B9AEC9',
            fontSize: '14px',
            lineHeight: 1.6
        },
        button: {
            background: 'linear-gradient(135deg, #B8A0E8, #9275CE)',
            color: '#211B32',
            border: 'none',
            borderRadius: '10px',
            padding: '12px 22px',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: '14px'
        },
        secondaryButton: {
            background: '#403650',
            color: '#F0EAF7',
            border: '1px solid rgba(184,160,232,0.2)',
            borderRadius: '10px',
            padding: '11px 18px',
            cursor: 'pointer',
            fontSize: '14px'
        },
        input: {
            width: '100%',
            padding: '12px',
            background: '#211B32',
            color: '#F0EAF7',
            border: '1px solid rgba(184,160,232,0.3)',
            borderRadius: '9px',
            marginTop: '8px',
            outline: 'none',
            boxSizing: 'border-box'
        },
        select: {
            width: '100%',
            padding: '12px',
            background: '#211B32',
            color: '#F0EAF7',
            border: '1px solid rgba(184,160,232,0.3)',
            borderRadius: '9px',
            marginTop: '9px',
            outline: 'none',
            boxSizing: 'border-box'
        },
        label: {
            color: '#D9CDE9',
            fontSize: '13px',
            fontWeight: 600
        }
    }

    return (
        <div className="aurora-dashboard aptitude-page">
            <style>{`
                .aptitude-page {
                    min-height: 100vh;
                    overflow-x: hidden;
                }

                .aptitude-page .dashboard-content {
                    min-width: 0;
                }

                .aptitude-page .aptitude-exam-status {
                    display: flex;
                    align-items: center;
                    gap: 22px;
                    flex-wrap: wrap;
                    background: rgba(25,20,38,0.55);
                    border: 1px solid rgba(184,160,232,0.13);
                    border-radius: 12px;
                    padding: 15px 17px;
                    box-sizing: border-box;
                }

                .aptitude-page .aptitude-timer {
                    min-width: 145px;
                    padding-right: 22px;
                    border-right: 1px solid rgba(184,160,232,0.18);
                }

                .aptitude-page .aptitude-progress {
                    flex: 1 1 180px;
                    min-width: 150px;
                }

                .aptitude-page .aptitude-submit {
                    flex: 0 0 auto;
                }

                @media (max-width: 768px) {
                    .aptitude-page .dashboard-content {
                        width: 100% !important;
                        max-width: 100% !important;
                        padding: 88px 16px 35px !important;
                        margin: 0 auto !important;
                    }

                    .aptitude-page .aptitude-exam-status {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
                        gap: 14px;
                        padding: 14px;
                    }

                    .aptitude-page .aptitude-timer {
                        min-width: 0;
                        padding-right: 10px;
                        border-right: 1px solid rgba(184,160,232,0.18);
                    }

                    .aptitude-page .aptitude-progress {
                        min-width: 0;
                        width: 100%;
                    }

                    .aptitude-page .aptitude-submit {
                        grid-column: 1 / -1;
                        width: 100%;
                    }

                    .aptitude-page .aptitude-submit button {
                        width: 100%;
                        min-height: 44px;
                    }

                    .aptitude-page .aptitude-panel {
                        padding: 20px;
                    }
                }

                @media (max-width: 480px) {
                    .aptitude-page .dashboard-content {
                        padding: 82px 12px 28px !important;
                    }

                    .aptitude-page .aptitude-exam-status {
                        grid-template-columns: 1fr;
                        gap: 14px;
                    }

                    .aptitude-page .aptitude-timer {
                        border-right: none;
                        border-bottom: 1px solid rgba(184,160,232,0.18);
                        padding: 0 0 12px;
                    }

                    .aptitude-page .aptitude-progress {
                        padding-bottom: 4px;
                    }

                    .aptitude-page .aptitude-panel {
                        padding: 17px;
                        border-radius: 14px;
                    }

                    .aptitude-page .aptitude-question-actions {
                        display: grid !important;
                        grid-template-columns: 1fr 1fr;
                    }

                    .aptitude-page .aptitude-question-actions button {
                        width: 100%;
                        min-width: 0;
                        padding: 11px 8px;
                    }

                    .aptitude-page .aptitude-question-actions button:last-child {
                        grid-column: 1 / -1;
                    }

                    .aptitude-page .aptitude-page-heading {
                        font-size: 21px !important;
                    }
                }
            `}</style>

            <Navbar />

            <main className="dashboard-content" style={styles.content}>

                {!started && !submitted && (
                    <div style={{ marginBottom: '28px' }}>
                        <h1 style={styles.heading}>Timed Aptitude Practice</h1>

                        <p style={styles.muted}>
                            Practice your questions, track your time, and analyse
                            your topic-wise accuracy.
                        </p>
                    </div>
                )}

                {loading && (
                    <div style={styles.panel}>
                        <p style={styles.muted}>
                            Loading your aptitude question bank...
                        </p>
                    </div>
                )}

                {error && (
                    <div style={{
                        ...styles.panel,
                        borderColor: 'rgba(242,139,157,0.4)'
                    }}>
                        <h2 style={{ fontSize: '18px', marginBottom: '10px' }}>
                            Unable to load questions
                        </h2>

                        <p style={styles.muted}>{error}</p>

                        <button
                            style={{ ...styles.button, marginTop: '18px' }}
                            onClick={() => loadQuestions()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !started && !submitted && (
                    <>
                        <div style={styles.panel}>
                            <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>
                                Add Aptitude Question
                            </h2>

                            <p style={styles.muted}>
                                Create your own questions and build your personal
                                aptitude question bank.
                            </p>

                            <form onSubmit={handleAddQuestion}>
                                <div style={{ marginTop: '22px' }}>
                                    <label style={styles.label}>Topic</label>

                                    <input
                                        style={styles.input}
                                        type="text"
                                        placeholder="e.g. Percentage, Profit and Loss, Reasoning"
                                        value={topic}
                                        onChange={event => setTopic(event.target.value)}
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div style={{ marginTop: '18px' }}>
                                    <label style={styles.label}>Question</label>

                                    <textarea
                                        style={{
                                            ...styles.input,
                                            minHeight: '100px',
                                            resize: 'vertical',
                                            fontFamily: 'inherit'
                                        }}
                                        placeholder="Write your aptitude question here..."
                                        value={questionText}
                                        onChange={event => setQuestionText(event.target.value)}
                                        maxLength={2000}
                                        required
                                    />
                                </div>

                                <div style={{ marginTop: '22px' }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '12px',
                                        flexWrap: 'wrap'
                                    }}>
                                        <label style={styles.label}>Answer Options</label>

                                        <span style={styles.muted}>
                                            {options.length}/6 options
                                        </span>
                                    </div>

                                    <div style={{
                                        display: 'grid',
                                        gap: '12px',
                                        marginTop: '12px'
                                    }}>
                                        {options.map((option, index) => (
                                            <div
                                                key={index}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    minWidth: 0
                                                }}
                                            >
                                                <span style={{
                                                    color: '#B8A0E8',
                                                    fontWeight: 700,
                                                    minWidth: '22px'
                                                }}>
                                                    {String.fromCharCode(65 + index)}.
                                                </span>

                                                <input
                                                    style={{
                                                        ...styles.input,
                                                        marginTop: 0,
                                                        flex: 1,
                                                        minWidth: 0
                                                    }}
                                                    type="text"
                                                    placeholder={`Enter option ${index + 1}`}
                                                    value={option}
                                                    onChange={event =>
                                                        handleOptionChange(index, event.target.value)
                                                    }
                                                    maxLength={300}
                                                    required
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => removeOption(index)}
                                                    disabled={options.length <= 2}
                                                    style={{
                                                        ...styles.secondaryButton,
                                                        padding: '10px 13px',
                                                        flexShrink: 0,
                                                        opacity: options.length <= 2 ? 0.4 : 1
                                                    }}
                                                    aria-label={`Remove option ${index + 1}`}
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={addOption}
                                        disabled={options.length >= 6}
                                        style={{
                                            ...styles.secondaryButton,
                                            marginTop: '14px',
                                            opacity: options.length >= 6 ? 0.5 : 1
                                        }}
                                    >
                                        + Add Option
                                    </button>
                                </div>

                                <div style={{ marginTop: '22px' }}>
                                    <label style={styles.label}>
                                        Select Correct Answer
                                    </label>

                                    <div style={{
                                        display: 'grid',
                                        gap: '10px',
                                        marginTop: '12px'
                                    }}>
                                        {options.map((option, index) => (
                                            <label
                                                key={index}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    color: '#F0EAF7',
                                                    fontSize: '14px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <input
                                                    type="radio"
                                                    name="correctOption"
                                                    value={String(index)}
                                                    checked={correctOption === String(index)}
                                                    onChange={event =>
                                                        setCorrectOption(event.target.value)
                                                    }
                                                />

                                                <span>
                                                    {String.fromCharCode(65 + index)}.
                                                    {' '}
                                                    {option.trim() || `Option ${index + 1}`}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={savingQuestion}
                                    style={{
                                        ...styles.button,
                                        marginTop: '25px',
                                        opacity: savingQuestion ? 0.65 : 1
                                    }}
                                >
                                    {savingQuestion ? 'Saving Question...' : 'Add Question'}
                                </button>
                            </form>
                        </div>

                        <div style={styles.panel}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap'
                            }}>
                                <h2 style={{ fontSize: '20px' }}>
                                    Your Question Bank
                                </h2>

                                <span style={{
                                    background: 'rgba(184,160,232,0.15)',
                                    color: '#D7C6F5',
                                    borderRadius: '20px',
                                    padding: '7px 13px',
                                    fontSize: '13px'
                                }}>
                                    {questions.length} Questions
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowQuestionBank(previous => !previous)}
                                style={{
                                    ...styles.secondaryButton,
                                    width: '100%',
                                    marginTop: '18px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '9px'
                                }}
                            >
                                {showQuestionBank ? 'Hide Question Bank' : 'View Question Bank'}

                                <span>
                                    {showQuestionBank ? '▲' : '▼'}
                                </span>
                            </button>

                            {showQuestionBank && (
                                <div style={{
                                    marginTop: '18px',
                                    maxHeight: '350px',
                                    overflowY: 'auto',
                                    paddingRight: '8px',
                                    display: 'grid',
                                    gap: '12px'
                                }}>
                                    {questions.length === 0 ? (
                                        <div style={{
                                            textAlign: 'center',
                                            padding: '25px 10px'
                                        }}>
                                            <h3 style={{
                                                fontSize: '17px',
                                                marginBottom: '10px'
                                            }}>
                                                Your question bank is empty
                                            </h3>

                                            <p style={styles.muted}>
                                                Add your first aptitude question using the form above.
                                            </p>
                                        </div>
                                    ) : (
                                        questions.map((question, index) => (
                                            <div
                                                key={question._id}
                                                style={{
                                                    background: '#211B32',
                                                    border: '1px solid rgba(184,160,232,0.13)',
                                                    borderRadius: '12px',
                                                    padding: '16px'
                                                }}
                                            >
                                                <div style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    gap: '12px',
                                                    flexWrap: 'wrap',
                                                    marginBottom: '10px'
                                                }}>
                                                    <span style={{
                                                        color: '#A8D8CB',
                                                        fontSize: '12px',
                                                        fontWeight: 600
                                                    }}>
                                                        {question.topic}
                                                    </span>

                                                    <span style={styles.muted}>
                                                        Question {index + 1}
                                                    </span>
                                                </div>

                                                <p style={{
                                                    color: '#F0EAF7',
                                                    lineHeight: 1.6
                                                }}>
                                                    {question.question}
                                                </p>

                                                <p style={{
                                                    ...styles.muted,
                                                    marginTop: '9px'
                                                }}>
                                                    {question.options?.length || 0} options
                                                </p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        <div style={styles.panel}>
                            <h2 style={{
                                fontSize: '20px',
                                marginBottom: '10px'
                            }}>
                                Start a New Test
                            </h2>

                            <p style={styles.muted}>
                                Available questions: {questions.length}
                            </p>

                            {questions.length < MINIMUM_QUESTIONS && (
                                <p style={{
                                    ...styles.muted,
                                    color: '#F2A0AE',
                                    marginTop: '12px'
                                }}>
                                    You need at least {MINIMUM_QUESTIONS} questions to start a test.
                                    Add {MINIMUM_QUESTIONS - questions.length} more question(s).
                                </p>
                            )}

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
                                gap: '20px',
                                marginTop: '22px'
                            }}>
                                <div>
                                    <label style={styles.label}>
                                        Number of Questions
                                    </label>

                                    <select
                                        style={styles.select}
                                        value={questionCount}
                                        onChange={event =>
                                            setQuestionCount(event.target.value)
                                        }
                                    >
                                        <option value="10">10 Questions</option>
                                        <option value="20">20 Questions</option>
                                        <option value="25">25 Questions</option>
                                        <option value="50">50 Questions</option>
                                        <option value="all">All Questions</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={styles.label}>
                                        Test Duration
                                    </label>

                                    <select
                                        style={styles.select}
                                        value={duration}
                                        onChange={event =>
                                            setDuration(event.target.value)
                                        }
                                    >
                                        <option value="1">1 Minute (Testing)</option>
                                        <option value="5">5 Minutes</option>
                                        <option value="10">10 Minutes</option>
                                        <option value="15">15 Minutes</option>
                                        <option value="20">20 Minutes</option>
                                        <option value="30">30 Minutes</option>
                                        <option value="45">45 Minutes</option>
                                        <option value="60">60 Minutes</option>
                                    </select>
                                </div>
                            </div>

                            <p style={{
                                ...styles.muted,
                                marginTop: '18px'
                            }}>
                                {questionCount === 'all'
                                    ? questions.length
                                    : Number(questionCount)} questions are required for this test.
                            </p>

                            <button
                                style={{
                                    ...styles.button,
                                    marginTop: '18px',
                                    opacity: questions.length < MINIMUM_QUESTIONS ||
                                        (questionCount !== 'all' && questions.length < Number(questionCount))
                                        ? 0.45
                                        : 1,
                                    cursor: questions.length < MINIMUM_QUESTIONS ||
                                        (questionCount !== 'all' && questions.length < Number(questionCount))
                                        ? 'not-allowed'
                                        : 'pointer'
                                }}
                                onClick={startTest}
                                disabled={
                                    questions.length < MINIMUM_QUESTIONS ||
                                    (questionCount !== 'all' && questions.length < Number(questionCount))
                                }
                            >
                                {questions.length < MINIMUM_QUESTIONS
                                    ? `Add ${MINIMUM_QUESTIONS - questions.length} More Questions`
                                    : questionCount !== 'all' && questions.length < Number(questionCount)
                                        ? `Add ${Number(questionCount) - questions.length} More Questions`
                                        : 'Start Test'}
                            </button>
                        </div>
                    </>
                )}

                {started && currentQuestion && (
                    <>
                        <div style={{
                            background: 'linear-gradient(135deg, #30283F, #261F35)',
                            border: '1px solid rgba(184,160,232,0.22)',
                            borderRadius: '16px',
                            padding: '20px 22px',
                            marginBottom: '20px',
                            boxShadow: '0 8px 28px rgba(0,0,0,0.13)',
                            boxSizing: 'border-box',
                            minWidth: 0
                        }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap',
                                marginBottom: '18px'
                            }}>
                                <div>
                                    <h1 className="aptitude-page-heading" style={{
                                        fontSize: '21px',
                                        fontWeight: 700,
                                        margin: 0
                                    }}>
                                        Aptitude Test
                                    </h1>

                                    <p style={{
                                        ...styles.muted,
                                        fontSize: '12px',
                                        marginTop: '4px'
                                    }}>
                                        Answer all questions before the time runs out.
                                    </p>
                                </div>

                                <span style={{
                                    background: 'rgba(168,216,203,0.12)',
                                    color: '#A8D8CB',
                                    border: '1px solid rgba(168,216,203,0.25)',
                                    borderRadius: '20px',
                                    padding: '7px 13px',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    letterSpacing: '0.5px'
                                }}>
                                    TEST IN PROGRESS
                                </span>
                            </div>

                            <div className="aptitude-exam-status">
                                <div className="aptitude-timer">
                                    <p style={{
                                        color: '#B9AEC9',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        letterSpacing: '1px',
                                        marginBottom: '6px'
                                    }}>
                                        TIME REMAINING
                                    </p>

                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'baseline',
                                        gap: '7px'
                                    }}>
                                        <span style={{
                                            fontSize: '27px',
                                            lineHeight: 1,
                                            color: secondsLeft <= 60 ? '#F28B9D' : '#D7C6F5',
                                            fontWeight: 750,
                                            fontVariantNumeric: 'tabular-nums'
                                        }}>
                                            {formatTime(secondsLeft)}
                                        </span>

                                        <span style={{
                                            fontSize: '11px',
                                            color: '#B9AEC9'
                                        }}>
                                            min
                                        </span>
                                    </div>
                                </div>

                                <div className="aptitude-progress">
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '10px',
                                        marginBottom: '9px'
                                    }}>
                                        <span style={{
                                            color: '#B9AEC9',
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            letterSpacing: '1px'
                                        }}>
                                            YOUR PROGRESS
                                        </span>

                                        <span style={{
                                            color: '#D7C6F5',
                                            fontSize: '12px',
                                            fontWeight: 700
                                        }}>
                                            {progressPercentage}%
                                        </span>
                                    </div>

                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'baseline',
                                        gap: '5px',
                                        marginBottom: '8px'
                                    }}>
                                        <span style={{
                                            color: '#A8D8CB',
                                            fontSize: '22px',
                                            fontWeight: 700,
                                            fontVariantNumeric: 'tabular-nums'
                                        }}>
                                            {answeredCount}
                                        </span>

                                        <span style={{
                                            color: '#B9AEC9',
                                            fontSize: '13px'
                                        }}>
                                            / {testQuestions.length} answered
                                        </span>
                                    </div>

                                    <div style={{
                                        height: '6px',
                                        background: '#403650',
                                        borderRadius: '20px',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${progressPercentage}%`,
                                            height: '100%',
                                            background: 'linear-gradient(90deg, #9275CE, #B8A0E8)',
                                            borderRadius: '20px',
                                            transition: 'width 0.25s ease'
                                        }} />
                                    </div>
                                </div>

                                <div className="aptitude-submit">
                                    <button
                                        type="button"
                                        style={{
                                            ...styles.button,
                                            minHeight: '44px',
                                            padding: '0 22px',
                                            whiteSpace: 'nowrap',
                                            opacity: submitting ? 0.6 : 1,
                                            cursor: submitting ? 'not-allowed' : 'pointer'
                                        }}
                                        disabled={submitting}
                                        onClick={confirmSubmit}
                                    >
                                        {submitting ? 'Submitting...' : 'Submit Test'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {submissionError && (
                            <div style={{
                                ...styles.panel,
                                borderColor: 'rgba(242,139,157,0.4)'
                            }}>
                                <p style={styles.muted}>{submissionError}</p>

                                <button
                                    style={{
                                        ...styles.button,
                                        marginTop: '15px'
                                    }}
                                    onClick={retrySubmission}
                                    disabled={submitting}
                                >
                                    Retry Submission
                                </button>
                            </div>
                        )}

                        <div className="aptitude-panel" style={styles.panel}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap',
                                marginBottom: '22px'
                            }}>
                                <span style={{
                                    background: 'rgba(184,160,232,0.14)',
                                    color: '#D7C6F5',
                                    padding: '7px 12px',
                                    borderRadius: '8px',
                                    fontSize: '12px',
                                    fontWeight: 700
                                }}>
                                    QUESTION {currentIndex + 1} OF {testQuestions.length}
                                </span>

                                <span style={{
                                    color: '#A8D8CB',
                                    background: 'rgba(168,216,203,0.1)',
                                    borderRadius: '20px',
                                    padding: '7px 12px',
                                    fontSize: '12px',
                                    fontWeight: 600
                                }}>
                                    {currentQuestion.topic}
                                </span>
                            </div>

                            <h2 style={{
                                fontSize: '19px',
                                lineHeight: 1.7,
                                marginBottom: '25px',
                                fontWeight: 600,
                                overflowWrap: 'anywhere'
                            }}>
                                {currentQuestion.question}
                            </h2>

                            <div style={{
                                display: 'grid',
                                gap: '12px'
                            }}>
                                {currentQuestion.options.map((option, index) => {
                                    const selected =
                                        answers[currentQuestion._id] === option

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => selectAnswer(option)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '13px',
                                                textAlign: 'left',
                                                padding: '15px',
                                                borderRadius: '11px',
                                                cursor: 'pointer',
                                                background: selected
                                                    ? 'rgba(184,160,232,0.18)'
                                                    : '#211B32',
                                                color: '#F0EAF7',
                                                border: selected
                                                    ? '1px solid #B8A0E8'
                                                    : '1px solid rgba(184,160,232,0.15)',
                                                transition: 'all 0.2s ease',
                                                width: '100%',
                                                minWidth: 0,
                                                boxSizing: 'border-box'
                                            }}
                                        >
                                            <span style={{
                                                width: '29px',
                                                height: '29px',
                                                display: 'grid',
                                                placeItems: 'center',
                                                borderRadius: '50%',
                                                background: selected ? '#B8A0E8' : '#403650',
                                                color: selected ? '#211B32' : '#F0EAF7',
                                                fontWeight: 700,
                                                flexShrink: 0
                                            }}>
                                                {String.fromCharCode(65 + index)}
                                            </span>

                                            <span style={{
                                                lineHeight: 1.5,
                                                fontSize: '14px',
                                                overflowWrap: 'anywhere'
                                            }}>
                                                {option}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="aptitude-question-actions" style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px',
                                marginTop: '30px',
                                paddingTop: '20px',
                                borderTop: '1px solid rgba(184,160,232,0.13)'
                            }}>
                                <button
                                    type="button"
                                    style={{
                                        ...styles.secondaryButton,
                                        opacity: currentIndex === 0 ? 0.4 : 1,
                                        cursor: currentIndex === 0 ? 'not-allowed' : 'pointer'
                                    }}
                                    disabled={currentIndex === 0}
                                    onClick={() =>
                                        setCurrentIndex(index => index - 1)
                                    }
                                >
                                    ← Previous
                                </button>

                                <button
                                    type="button"
                                    style={styles.secondaryButton}
                                    onClick={() => selectAnswer('')}
                                >
                                    Clear Answer
                                </button>

                                {currentIndex < testQuestions.length - 1 ? (
                                    <button
                                        type="button"
                                        style={styles.button}
                                        onClick={() =>
                                            setCurrentIndex(index => index + 1)
                                        }
                                    >
                                        Next Question →
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        style={styles.button}
                                        disabled={submitting}
                                        onClick={confirmSubmit}
                                    >
                                        Finish Test
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="aptitude-panel" style={styles.panel}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '10px',
                                marginBottom: '16px'
                            }}>
                                <h3 style={{ fontSize: '17px' }}>
                                    Question Overview
                                </h3>

                                <span style={styles.muted}>
                                    {answeredCount} of {testQuestions.length} answered
                                </span>
                            </div>

                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '10px'
                            }}>
                                {testQuestions.map((question, index) => {
                                    const isAnswered =
                                        answers[question._id] !== ''

                                    return (
                                        <button
                                            key={question._id}
                                            type="button"
                                            onClick={() => setCurrentIndex(index)}
                                            style={{
                                                width: '40px',
                                                height: '40px',
                                                borderRadius: '9px',
                                                cursor: 'pointer',
                                                color: '#F0EAF7',
                                                background: currentIndex === index
                                                    ? '#9275CE'
                                                    : isAnswered
                                                        ? 'rgba(168,216,203,0.2)'
                                                        : '#211B32',
                                                border: currentIndex === index
                                                    ? '2px solid #D7C6F5'
                                                    : isAnswered
                                                        ? '1px solid #A8D8CB'
                                                        : '1px solid rgba(184,160,232,0.2)',
                                                fontWeight: 600
                                            }}
                                        >
                                            {index + 1}
                                        </button>
                                    )
                                })}
                            </div>

                            <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '16px',
                                marginTop: '18px'
                            }}>
                                {[
                                    { color: '#9275CE', label: 'Current' },
                                    { color: '#A8D8CB', label: 'Answered' },
                                    { color: '#403650', label: 'Not answered' }
                                ].map(item => (
                                    <div
                                        key={item.label}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '7px'
                                        }}
                                    >
                                        <span style={{
                                            width: '9px',
                                            height: '9px',
                                            borderRadius: '3px',
                                            background: item.color
                                        }} />

                                        <span style={{
                                            color: '#B9AEC9',
                                            fontSize: '12px'
                                        }}>
                                            {item.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {submitting && (
                    <div style={styles.panel}>
                        <p style={styles.muted}>
                            Submitting your answers and saving your result...
                        </p>
                    </div>
                )}

                {submitted && result && (
                    <>
                        <div style={styles.panel}>
                            <h2 style={styles.heading}>Test Completed!</h2>

                            <p style={styles.muted}>
                                Your aptitude test result has been saved.
                            </p>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(150px, 100%), 1fr))',
                                gap: '15px',
                                marginTop: '25px'
                            }}>
                                {[
                                    {
                                        label: 'Score',
                                        value: `${result.score}/${result.total}`
                                    },
                                    {
                                        label: 'Accuracy',
                                        value: `${result.accuracy}%`
                                    },
                                    {
                                        label: 'Correct Answers',
                                        value: result.score
                                    },
                                    {
                                        label: 'Incorrect / Skipped',
                                        value: result.total - result.score
                                    }
                                ].map(item => (
                                    <div
                                        key={item.label}
                                        style={{
                                            background: '#211B32',
                                            padding: '18px',
                                            borderRadius: '12px',
                                            minWidth: 0
                                        }}
                                    >
                                        <p style={styles.muted}>
                                            {item.label}
                                        </p>

                                        <h2 style={{
                                            fontSize: '25px',
                                            marginTop: '8px'
                                        }}>
                                            {item.value}
                                        </h2>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div style={styles.panel}>
                            <TopicAccuracyChart
                                topicScores={result.topicScores || []}
                            />
                        </div>

                        <button
                            style={styles.button}
                            onClick={handleRestart}
                        >
                            Back to Question Bank
                        </button>
                    </>
                )}
            </main>
        </div>
    )
}

export default AptitudeTestPage
