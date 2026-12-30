
import { useCallback, useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import SpeakTimer from '../components/SpeakTimer'
import SelfRateForm from '../components/SelfRateForm'

const SpeakAloudPage = () => {
    const [question, setQuestion] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [transcript, setTranscript] = useState('')
    const [listening, setListening] = useState(false)
    const [speechSupported, setSpeechSupported] = useState(true)
    const [elapsedSeconds, setElapsedSeconds] = useState(0)
    const [submitting, setSubmitting] = useState(false)
    const [practiceResult, setPracticeResult] = useState(null)
    const [timeFinished, setTimeFinished] = useState(false)
    const [timerKey, setTimerKey] = useState(0)
    const [timerAutoStart, setTimerAutoStart] = useState(false)

    const recognitionRef = useRef(null)

    const fetchNextQuestion = async () => {
        try {
            setLoading(true)
            setError('')
            setQuestion(null)
            setTranscript('')
            setElapsedSeconds(0)
            setPracticeResult(null)
            setTimeFinished(false)
            setTimerAutoStart(false)
            setTimerKey(previous => previous + 1)

            const response = await API.get('/speak-practices/next')

            const nextQuestion =
                response.data?.question ||
                response.data?.data?.question ||
                response.data?.data ||
                response.data

            if (!nextQuestion || !nextQuestion._id) {
                setQuestion(null)
                return
            }

            setQuestion(nextQuestion)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your next question. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchNextQuestion()

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition

        if (!SpeechRecognition) {
            setSpeechSupported(false)
            return
        }

        const recognition = new SpeechRecognition()

        recognition.continuous = true
        recognition.interimResults = false
        recognition.lang = 'en-IN'

        recognition.onresult = (event) => {
            let newText = ''

            for (
                let index = event.resultIndex;
                index < event.results.length;
                index++
            ) {
                if (event.results[index].isFinal) {
                    newText += event.results[index][0].transcript + ' '
                }
            }

            if (newText.trim()) {
                setTranscript((previous) =>
                    `${previous} ${newText}`.trim()
                )
            }
        }

        recognition.onerror = (event) => {
            setListening(false)

            if (event.error === 'not-allowed') {
                toast.error('Please allow microphone access in your browser.')
            } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
                toast.error('Speech recognition stopped. You can try again.')
            }
        }

        recognition.onend = () => {
            setListening(false)
        }

        recognitionRef.current = recognition

        return () => {
            recognition.onresult = null
            recognition.onend = null
            recognition.onerror = null
            recognition.stop()
            recognitionRef.current = null
        }
    }, [])

    const startSpeaking = () => {
        if (!speechSupported || !recognitionRef.current) {
            toast.error('Speech recognition is not supported in this browser.')
            return
        }

        if (timeFinished || practiceResult) return

        try {
            recognitionRef.current.start()
            setTimerAutoStart(true)
            setListening(true)
        } catch (err) {
            toast.error('Microphone is already active or unavailable.')
        }
    }

    const stopSpeaking = () => {
        recognitionRef.current?.stop()
        setListening(false)
        setTimerAutoStart(false)
    }

    const handleTimeUpdate = useCallback((seconds) => {
        setElapsedSeconds(seconds)
    }, [])

    const handleTimeLimit = useCallback(() => {
        setTimeFinished(true)
        setTimerAutoStart(false)
        recognitionRef.current?.stop()
        setListening(false)
        toast('Your 3-minute speaking time is over.')
    }, [])

    const handleSubmitRating = async (ratings) => {
        if (!question?._id) {
            toast.error('Please select a question first.')
            return
        }

        if (!transcript.trim()) {
            toast.error('Please speak or enter your explanation first.')
            return
        }

        // Stop both microphone and timer before submitting.
        recognitionRef.current?.stop()
        setListening(false)
        setTimerAutoStart(false)

        try {
            setSubmitting(true)

            const response = await API.post('/speak-practices', {
                questionId: question._id,
                seconds: elapsedSeconds,
                transcript: transcript.trim(),
                clearSteps: ratings.clearSteps,
                gaveExample: ratings.gaveExample
            })

            setPracticeResult(
                response.data?.practice ||
                response.data?.result ||
                response.data
            )

            toast.success('Your speaking practice has been saved!')
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to save your speaking practice. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    const handleNextQuestion = () => {
        recognitionRef.current?.stop()
        setListening(false)
        setTimerAutoStart(false)
        fetchNextQuestion()
    }

    const panelStyle = {
        background: '#30283F',
        border: '1px solid rgba(184,160,232,0.2)',
        borderRadius: '18px',
        padding: '22px',
        marginBottom: '22px',
        boxSizing: 'border-box'
    }

    const secondaryText = {
        color: '#AFA3C2',
        fontSize: '13px',
        lineHeight: 1.6
    }

    const aiStars = Math.min(
        5,
        Math.max(0, Number(
            practiceResult?.stars ??
            practiceResult?.aiStars ??
            0
        ))
    )

    const aiFeedback =
        practiceResult?.aiFeedback ||
        practiceResult?.feedback ||
        practiceResult?.evaluation

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div className="dashboard-welcome">
                    <div>
                        <p className="dashboard-eyebrow">
                            COMMUNICATION PRACTICE
                        </p>

                        <h1>Explain It Aloud</h1>

                        <p>
                            Practise explaining coding solutions as if you
                            were answering an interview question.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="empty-state aurora-panel">
                        <p>Finding your next question...</p>
                    </div>
                ) : error ? (
                    <div style={panelStyle}>
                        <p style={{ color: '#F28B9D' }}>{error}</p>

                        <button
                            type="button"
                            onClick={fetchNextQuestion}
                            style={primaryButtonStyle}
                        >
                            Try Again
                        </button>
                    </div>
                ) : !question ? (
                    <div style={{ ...panelStyle, textAlign: 'center' }}>
                        <h2 style={{ color: '#F0EAF7' }}>
                            No questions available
                        </h2>

                        <p style={secondaryText}>
                            You have no eligible solved questions left to
                            practise right now. Solve and save more questions
                            to continue.
                        </p>

                        <button
                            type="button"
                            onClick={fetchNextQuestion}
                            style={primaryButtonStyle}
                        >
                            Check Again
                        </button>
                    </div>
                ) : practiceResult ? (
                    <div style={panelStyle}>
                        <h2 style={{ color: '#A8D8CB', marginTop: 0 }}>
                            Practice Saved Successfully!
                        </h2>

                        <p style={secondaryText}>
                            Your explanation has been evaluated by AI.
                        </p>

                        <div
                            style={{
                                marginTop: '20px',
                                padding: '18px',
                                borderRadius: '12px',
                                background: 'rgba(184,160,232,0.10)',
                                border: '1px solid rgba(184,160,232,0.25)'
                            }}
                        >
                            <h3 style={{ color: '#D8CCE8', marginTop: 0 }}>
                                AI Star Rating
                            </h3>

                            <div style={{
                                color: '#F5C96A',
                                fontSize: '30px',
                                letterSpacing: '4px'
                            }}>
                                {'★'.repeat(aiStars)}
                                {'☆'.repeat(5 - aiStars)}
                            </div>

                            <p style={{ color: '#F0EAF7' }}>
                                {aiStars} out of 5 stars awarded by AI
                            </p>
                        </div>

                        {aiFeedback ? (
                            <div
                                style={{
                                    marginTop: '20px',
                                    padding: '18px',
                                    borderRadius: '12px',
                                    background: 'rgba(168,216,203,0.08)',
                                    border: '1px solid rgba(168,216,203,0.25)'
                                }}
                            >
                                <h3 style={{ color: '#A8D8CB', marginTop: 0 }}>
                                    AI Feedback
                                </h3>

                                <p style={{ color: '#F0EAF7', lineHeight: 1.7 }}>
                                    {typeof aiFeedback === 'string'
                                        ? aiFeedback
                                        : JSON.stringify(aiFeedback, null, 2)}
                                </p>
                            </div>
                        ) : (
                            <p style={secondaryText}>
                                No additional AI feedback was returned.
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={handleNextQuestion}
                            style={{ ...primaryButtonStyle, marginTop: '20px' }}
                        >
                            Practise Another Question
                        </button>
                    </div>
                ) : (
                    <>
                        <section style={panelStyle}>
                            <p className="dashboard-eyebrow">
                                YOUR SELECTED QUESTION
                            </p>

                            {/* Question and timer side by side */}
                            <div
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'flex-start',
                                    gap: '22px'
                                }}
                            >
                                <div style={{
                                    flex: '1 1 300px',
                                    minWidth: 0
                                }}>
                                    <h2
                                        style={{
                                            color: '#F0EAF7',
                                            fontSize: '22px',
                                            margin: '8px 0'
                                        }}
                                    >
                                        {question.title}
                                    </h2>

                                    <div
                                        style={{
                                            display: 'flex',
                                            flexWrap: 'wrap',
                                            gap: '10px',
                                            marginTop: '14px'
                                        }}
                                    >
                                        {question.topic && (
                                            <span style={infoBadgeStyle}>
                                                {question.topic}
                                            </span>
                                        )}

                                        {question.difficulty && (
                                            <span style={infoBadgeStyle}>
                                                {question.difficulty}
                                            </span>
                                        )}
                                    </div>

                                    {question.problemDescription && (
                                        <div style={{ marginTop: '18px' }}>
                                            <h4 style={{ color: '#D8CCE8' }}>
                                                Problem Description
                                            </h4>

                                            <p style={secondaryText}>
                                                {question.problemDescription}
                                            </p>
                                        </div>
                                    )}

                                    {question.link && (
                                        <a
                                            href={question.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            style={{
                                                color: '#B8A0E8',
                                                display: 'inline-block',
                                                marginTop: '12px',
                                                fontSize: '13px'
                                            }}
                                        >
                                            Open Original Question ↗
                                        </a>
                                    )}
                                </div>

                                <div style={{
                                    flex: '0 1 230px',
                                    minWidth: '200px',
                                    width: '100%'
                                }}>
                                    <SpeakTimer
                                        key={timerKey}
                                        autoStart={timerAutoStart}
                                        onTimeUpdate={handleTimeUpdate}
                                        onLimitReached={handleTimeLimit}
                                    />
                                </div>
                            </div>
                        </section>

                        <section style={panelStyle}>
                            <h3 style={{ color: '#F0EAF7', marginTop: 0 }}>
                                Your Speaking Practice
                            </h3>

                            <p style={secondaryText}>
                                Explain your approach, steps, and an example
                                just as you would in a placement interview.
                                Aim to finish within three minutes.
                            </p>

                            {!speechSupported && (
                                <div
                                    style={{
                                        padding: '12px',
                                        margin: '15px 0',
                                        borderRadius: '10px',
                                        background: 'rgba(242,139,157,0.1)',
                                        color: '#F28B9D',
                                        fontSize: '13px'
                                    }}
                                >
                                    Speech recognition is not supported in
                                    this browser. Try Google Chrome, or type
                                    your explanation in the text area below.
                                </div>
                            )}

                            <div
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '10px',
                                    margin: '18px 0'
                                }}
                            >
                                {!listening ? (
                                    <button
                                        type="button"
                                        onClick={startSpeaking}
                                        disabled={!speechSupported || timeFinished}
                                        style={{
                                            ...primaryButtonStyle,
                                            opacity:
                                                !speechSupported || timeFinished
                                                    ? 0.5
                                                    : 1
                                        }}
                                    >
                                        <span aria-hidden="true">🎙</span>
                                        Start Speaking
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={stopSpeaking}
                                        style={{
                                            ...primaryButtonStyle,
                                            background: '#F28B9D'
                                        }}
                                    >
                                        Stop Speaking
                                    </button>
                                )}

                                <span
                                    style={{
                                        ...infoBadgeStyle,
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    {listening
                                        ? 'Microphone is listening'
                                        : 'Microphone is off'}
                                </span>
                            </div>

                            <label
                                htmlFor="speak-transcript"
                                style={{
                                    display: 'block',
                                    color: '#D8CCE8',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    marginBottom: '8px'
                                }}
                            >
                                Your Explanation Transcript
                            </label>

                            <textarea
                                id="speak-transcript"
                                value={transcript}
                                onChange={(event) =>
                                    setTranscript(event.target.value)
                                }
                                placeholder="Your spoken explanation will appear here. You can also type or edit it."
                                rows={7}
                                style={{
                                    width: '100%',
                                    boxSizing: 'border-box',
                                    resize: 'vertical',
                                    padding: '14px',
                                    background: '#211B32',
                                    border: '1px solid rgba(184,160,232,0.25)',
                                    borderRadius: '10px',
                                    color: '#F0EAF7',
                                    fontSize: '14px',
                                    lineHeight: 1.6,
                                    outline: 'none'
                                }}
                            />

                            <p style={secondaryText}>
                                Your speech is converted into text for AI
                                evaluation. This feature does not save an
                                audio recording.
                            </p>
                        </section>

                        <SelfRateForm
                            onSubmit={handleSubmitRating}
                            loading={submitting}
                        />
                    </>
                )}
            </main>
        </div>
    )
}

const primaryButtonStyle = {
    background: '#B8A0E8',
    color: '#211B32',
    border: 'none',
    borderRadius: '10px',
    padding: '12px 18px',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer'
}

const infoBadgeStyle = {
    padding: '7px 12px',
    borderRadius: '8px',
    background: 'rgba(184,160,232,0.13)',
    border: '1px solid rgba(184,160,232,0.25)',
    color: '#DCCBFA',
    fontSize: '12px',
    fontWeight: 600
}

export default SpeakAloudPage
