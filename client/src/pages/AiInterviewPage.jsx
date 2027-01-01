import { useEffect, useState } from 'react'
import API from '../api/axios'
import Navbar from '../components/Navbar'
import {
    generateFirstQuestion,
    generateMockInterview,
    saveMockInterview,
    getSavedMockInterview
} from '../api/ai'
import AiLoading from '../components/AiLoading'
import AiError from '../components/AiError'
import FeedbackCard from '../components/FeedbackCard'

const AiInterviewPage = () => {
    const [companies, setCompanies] = useState([])
    const [companyId, setCompanyId] = useState('')
    const [round, setRound] = useState('')
    const [question, setQuestion] = useState('')
    const [answer, setAnswer] = useState('')
    const [previousQuestions, setPreviousQuestions] = useState([])
    const [feedback, setFeedback] = useState(null)
    const [qa, setQa] = useState([])
    const [loading, setLoading] = useState(false)
    const [started, setStarted] = useState(false)
    const [completed, setCompleted] = useState(false)
    const [saved, setSaved] = useState(false)
    const [savedInterview, setSavedInterview] = useState(null)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    useEffect(() => {
        const loadData = async () => {
            try {
                const [companyResponse, interviewResponse] = await Promise.all([
                    API.get('/companies'),
                    getSavedMockInterview()
                ])

                const companyList = Array.isArray(companyResponse.data)
                    ? companyResponse.data
                    : companyResponse.data?.companies || []

                setCompanies(companyList)

                const interview = interviewResponse.data?.interview

                if (interview) {
                    const selectedCompanyId =
                        typeof interview.companyId === 'object'
                            ? interview.companyId?._id
                            : interview.companyId

                    setSavedInterview(interview)
                    setCompanyId(selectedCompanyId || '')
                    setRound(interview.round || '')
                    setQa(interview.qa || [])
                    setPreviousQuestions(
                        (interview.qa || []).map(item => item.question)
                    )
                    setStarted(true)
                    setCompleted(true)
                    setSaved(true)
                    setMessage('Latest saved interview loaded successfully.')
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load interview data.'
                )
            }
        }

        loadData()
    }, [])

    const resetInterview = () => {
        setQuestion('')
        setAnswer('')
        setPreviousQuestions([])
        setFeedback(null)
        setQa([])
        setStarted(false)
        setCompleted(false)
        setSaved(false)
        setSavedInterview(null)
        setError('')
        setMessage('')
    }

    const handleStart = async () => {
        if (!companyId || !round) {
            setError('Please select a company and interview round.')
            return
        }

        setLoading(true)
        setError('')
        setMessage('')

        try {
            const response = await generateFirstQuestion({
                companyId,
                round
            })

            setQuestion(response.data.question)
            setStarted(true)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to generate the first question.'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleGenerate = async () => {
        if (!answer.trim()) {
            setError('Please enter your answer.')
            return
        }

        setLoading(true)
        setError('')
        setMessage('')

        try {
            const currentQA = {
                question,
                answer,
                score: 0,
                improve: ''
            }

            const response = await generateMockInterview({
                companyId,
                round,
                previousQuestions,
                question,
                answer
            })

            const result = response.data

            currentQA.score = result.score
            currentQA.improve = result.improve

            setFeedback({
                ...result,
                nextQuestion: qa.length === 4 ? '' : result.nextQuestion
            })

            setQa(previous => [...previous, currentQA])

            if (qa.length === 4) {
                setCompleted(true)
                setQuestion('')
            } else {
                setQuestion(result.nextQuestion)
                setPreviousQuestions(previous => [...previous, question])
            }

            setAnswer('')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to generate feedback. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (qa.length !== 5) {
            setError('Complete all 5 questions before saving.')
            return
        }

        setLoading(true)
        setError('')
        setMessage('')

        try {
            await saveMockInterview({
                companyId,
                round,
                qa
            })

            setSaved(true)
            setMessage('Mock interview saved successfully.')

            const response = await getSavedMockInterview()
            setSavedInterview(response.data?.interview || null)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save or reload interview.'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleNewInterview = () => {
        resetInterview()
        setCompanyId('')
        setRound('')
    }

    return (
        <>
            <Navbar />

            <style>
                {`
                    .ai-interview-page {
                        width: 100%;
                        max-width: 1200px;
                        min-width: 0;
                        margin: 0 auto;
                        padding: 48px 28px 35px;
                        color: #f5f3ff;
                        box-sizing: border-box;
                        overflow-wrap: break-word;
                    }

                    .ai-interview-page * {
                        box-sizing: border-box;
                    }

                    .ai-interview-eyebrow {
                        color: #B8A0E8;
                        font-size: 13px;
                        font-weight: 700;
                        letter-spacing: 1.8px;
                        margin: 0 0 16px;
                    }

                    .ai-interview-heading {
                        font-size: 34px;
                        line-height: 1.3;
                        margin: 0 0 12px;
                        color: #f5f3ff;
                    }

                    .ai-interview-description {
                        color: #c4b5fd;
                        margin: 0 0 28px;
                        line-height: 1.6;
                    }

                    .ai-interview-card {
                        width: 100%;
                        padding: 28px;
                        border-radius: 16px;
                        background: rgba(196, 181, 253, 0.07);
                        border: 1px solid rgba(196, 181, 253, 0.18);
                    }

                    .ai-interview-card label {
                        display: block;
                        margin-bottom: 8px;
                        color: #e5ddf3;
                        font-size: 14px;
                        font-weight: 600;
                    }

                    .ai-interview-page button {
                        max-width: 100%;
                    }

                    @media (max-width: 900px) {
                        .ai-interview-page {
                            max-width: 100%;
                            padding: 90px 24px 35px;
                        }
                    }

                    @media (max-width: 600px) {
                        .ai-interview-page {
                            padding: 84px 16px 28px;
                        }

                        .ai-interview-heading {
                            font-size: 25px;
                            line-height: 1.4;
                        }

                        .ai-interview-eyebrow {
                            font-size: 11px;
                        }

                        .ai-interview-card {
                            padding: 16px;
                        }

                        .ai-interview-page button {
                            width: 100%;
                            min-height: 44px;
                        }

                        .ai-interview-page textarea,
                        .ai-interview-page select {
                            width: 100%;
                            max-width: 100%;
                        }
                    }
                `}
            </style>

            <div className="ai-interview-page">
                <p className="ai-interview-eyebrow">
                    AI PRACTICE
                </p>

                <h1 className="ai-interview-heading">
                    AI Mock Interview
                </h1>

                <p className="ai-interview-description">
                    Practice interview questions and get feedback on your answers.
                </p>

                <div className="ai-interview-card">
                    <label>Company</label>

                    <select
                        value={companyId}
                        disabled={started || loading || saved}
                        onChange={e => {
                            setCompanyId(e.target.value)
                            resetInterview()
                        }}
                        style={fieldStyle}
                    >
                        <option value="">Select company</option>

                        {companies.map(company => (
                            <option key={company._id} value={company._id}>
                                {company.name} - {company.role}
                            </option>
                        ))}
                    </select>

                    <label>Interview Round</label>

                    <select
                        value={round}
                        disabled={started || loading || saved}
                        onChange={e => {
                            setRound(e.target.value)
                            resetInterview()
                        }}
                        style={fieldStyle}
                    >
                        <option value="">Select round</option>

                        {companies
                            .find(company => company._id === companyId)
                            ?.rounds?.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                    </select>

                    {!started && !saved && (
                        <button
                            type="button"
                            onClick={handleStart}
                            disabled={loading}
                            style={buttonStyle}
                        >
                            Start Interview
                        </button>
                    )}

                    {started && (
                        <>
                            {!completed && (
                                <>
                                    <label>Interview Question {qa.length + 1}/5</label>

                                    <div style={questionStyle}>
                                        {question}
                                    </div>

                                    <label>Your Answer</label>

                                    <textarea
                                        value={answer}
                                        onChange={e => setAnswer(e.target.value)}
                                        placeholder="Write your answer..."
                                        rows="5"
                                        style={fieldStyle}
                                    />

                                    <button
                                        type="button"
                                        onClick={handleGenerate}
                                        disabled={loading}
                                        style={buttonStyle}
                                    >
                                        Submit Answer
                                    </button>
                                </>
                            )}

                            <p style={{ color: '#c4b5fd' }}>
                                Questions completed: {qa.length}/5
                            </p>

                            {feedback && (
                                <FeedbackCard feedback={feedback} />
                            )}

                            {completed && !saved && (
                                <>
                                    <h3>Interview Completed!</h3>
                                    <p>You have answered all 5 questions.</p>

                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        disabled={loading}
                                        style={buttonStyle}
                                    >
                                        Save Interview
                                    </button>
                                </>
                            )}
                        </>
                    )}

                    {saved && (
                        <>
                            <h3>Interview Saved!</h3>

                            {savedInterview && (
                                <p style={{ color: '#c4b5fd' }}>
                                    Your saved interview contains {savedInterview.qa?.length || 0} questions and answers.
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={handleNewInterview}
                                style={buttonStyle}
                            >
                                Start New Interview
                            </button>
                        </>
                    )}

                    {loading && <AiLoading />}

                    {error && <AiError message={error} />}

                    {message && (
                        <p style={{ color: '#86efac' }}>{message}</p>
                    )}
                </div>
            </div>
        </>
    )
}

const questionStyle = {
    padding: '15px',
    margin: '8px 0 18px',
    borderRadius: '9px',
    background: 'rgba(196, 181, 253, 0.12)',
    border: '1px solid rgba(196, 181, 253, 0.25)'
}

const fieldStyle = {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px',
    margin: '8px 0 18px',
    borderRadius: '8px',
    border: '1px solid rgba(196, 181, 253, 0.3)',
    background: '#241b35',
    color: '#f5f3ff',
    fontSize: '14px'
}

const buttonStyle = {
    padding: '11px 18px',
    marginTop: '12px',
    border: 'none',
    borderRadius: '8px',
    background: '#c4b5fd',
    color: '#241b35',
    fontWeight: '600',
    cursor: 'pointer'
}

export default AiInterviewPage