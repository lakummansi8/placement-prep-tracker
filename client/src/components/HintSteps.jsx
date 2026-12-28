
import { useState } from 'react'
import AiLoading from './AiLoading'
import AiError from './AiError'

const HintSteps = ({
    questionTitle,
    topic,
    studentTried,
    problemDescription = '',
    onSave,
    onCancel
}) => {
    const [hintNumber, setHintNumber] = useState(1)
    const [hints, setHints] = useState([])
    const [currentHint, setCurrentHint] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const generateHint = async () => {
        setLoading(true)
        setError('')
        setCurrentHint('')

        try {
            const { generateQuestionHint } = await import('../api/ai')

            const response = await generateQuestionHint({
                questionTitle,
                topic,
                hintNumber,
                studentTried,
                problemDescription
            })

            const hint = response.data?.hint

            if (!hint || typeof hint !== 'string') {
                throw new Error('Invalid hint received from AI.')
            }

            setCurrentHint(hint)

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to generate hint. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const saveHint = () => {
        if (!currentHint.trim()) return

        const updatedHints = [
            ...hints,
            currentHint.trim()
        ]

        setHints(updatedHints)

        if (onSave) {
            onSave({
                hintNumber,
                hint: currentHint.trim(),
                hints: updatedHints
            })
        }

        setCurrentHint('')
        setHintNumber(prev => prev + 1)
    }

    const cancelHint = () => {
        setCurrentHint('')
        setError('')

        if (onCancel) {
            onCancel()
        }
    }

    return (
        <div style={{
            padding: '20px',
            borderRadius: '14px',
            background: 'rgba(196, 181, 253, 0.07)',
            border: '1px solid rgba(196, 181, 253, 0.2)',
            color: '#f5f3ff'
        }}>
            <h3 style={{ marginTop: 0, color: '#c4b5fd' }}>
                AI Hints
            </h3>

            {hintNumber <= 3 ? (
                <p style={{ fontSize: '13px', color: '#c4b5fd' }}>
                    Hint {hintNumber} of 3
                </p>
            ) : null}

            {hints.map((hint, index) => (
                <div key={index} style={{
                    padding: '12px',
                    marginBottom: '10px',
                    borderRadius: '9px',
                    background: 'rgba(196, 181, 253, 0.08)'
                }}>
                    <strong>Hint {index + 1}</strong>
                    <p style={{ marginBottom: 0 }}>{hint}</p>
                </div>
            ))}

            {loading && <AiLoading />}

            {error && (
                <AiError
                    message={error}
                    onRetry={generateHint}
                />
            )}

            {currentHint && (
                <div style={{ marginTop: '14px' }}>
                    <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontSize: '13px'
                    }}>
                        Review or edit your hint:
                    </label>

                    <textarea
                        value={currentHint}
                        onChange={e => setCurrentHint(e.target.value)}
                        rows={4}
                        style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '12px',
                            borderRadius: '9px',
                            border: '1px solid rgba(196, 181, 253, 0.3)',
                            background: '#241b35',
                            color: '#fff',
                            resize: 'vertical'
                        }}
                    />

                    <p style={{
                        fontSize: '12px',
                        color: '#fda4af'
                    }}>
                        Made by AI, please check.
                    </p>

                    <div style={{
                        display: 'flex',
                        gap: '10px',
                        flexWrap: 'wrap'
                    }}>
                        <button
                            type="button"
                            onClick={saveHint}
                            style={buttonStyle}
                        >
                            Approve Hint
                        </button>

                        <button
                            type="button"
                            onClick={cancelHint}
                            style={{
                                ...buttonStyle,
                                background: 'rgba(251, 113, 133, 0.15)',
                                color: '#fda4af'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {!currentHint && !loading && hintNumber <= 3 && (
                <button
                    type="button"
                    onClick={generateHint}
                    style={buttonStyle}
                >
                    {`Get Hint ${hintNumber}`}
                </button>
            )}

            {hintNumber > 3 && (
                <p style={{ color: '#86efac' }}>
                    You have used all 3 hints.
                </p>
            )}
        </div>
    )
}

const buttonStyle = {
    padding: '10px 16px',
    border: 'none',
    borderRadius: '8px',
    background: '#c4b5fd',
    color: '#241b35',
    fontWeight: '600',
    cursor: 'pointer'
}

export default HintSteps
