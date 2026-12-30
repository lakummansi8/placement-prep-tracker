
import { useState } from 'react'

const SelfRateForm = ({ onSubmit, loading = false }) => {
    const [clearSteps, setClearSteps] = useState(null)
    const [gaveExample, setGaveExample] = useState(null)

    const handleSubmit = (e) => {
        e.preventDefault()

        if (clearSteps === null || gaveExample === null) return

        onSubmit({
            clearSteps,
            gaveExample
        })
    }

    const questionStyle = {
        marginBottom: '22px'
    }

    const optionStyle = (selected) => ({
        padding: '10px 22px',
        borderRadius: '10px',
        border: `1px solid ${selected ? '#B8A0E8' : 'rgba(184,160,232,0.25)'}`,
        background: selected ? 'rgba(184,160,232,0.16)' : 'transparent',
        color: selected ? '#D5C5F5' : '#FFFFFF',
        cursor: 'pointer',
        fontWeight: 600
    })

    return (
        <form onSubmit={handleSubmit}>
            <div style={questionStyle}>
                <p style={{ color: '#FFFFFF', fontWeight: 600 }}>
                    1. Did you explain the solution in clear steps?
                </p>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        type="button"
                        style={optionStyle(clearSteps === true)}
                        onClick={() => setClearSteps(true)}
                    >
                        Yes
                    </button>

                    <button
                        type="button"
                        style={optionStyle(clearSteps === false)}
                        onClick={() => setClearSteps(false)}
                    >
                        No
                    </button>
                </div>
            </div>

            <div style={questionStyle}>
                <p style={{ color: '#FFFFFF', fontWeight: 600 }}>
                    2. Did you include an example?
                </p>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        type="button"
                        style={optionStyle(gaveExample === true)}
                        onClick={() => setGaveExample(true)}
                    >
                        Yes
                    </button>

                    <button
                        type="button"
                        style={optionStyle(gaveExample === false)}
                        onClick={() => setGaveExample(false)}
                    >
                        No
                    </button>
                </div>
            </div>

            <div style={{
                padding: '15px',
                borderRadius: '12px',
                background: 'rgba(184,160,232,0.10)',
                marginBottom: '20px'
            }}>
                <p style={{ color: '#D5C5CB', margin: 0 }}>
                    Your AI-generated star rating will appear after your
                    explanation is evaluated.
                </p>
            </div>

            <button
                type="submit"
                disabled={loading || clearSteps === null || gaveExample === null}
                style={{
                    width: '100%',
                    padding: '13px',
                    border: 'none',
                    borderRadius: '10px',
                    background: '#B8A0E8',
                    color: '#211B32',
                    fontWeight: 700,
                    cursor: 'pointer',
                    opacity: loading || clearSteps === null || gaveExample === null
                        ? 0.5
                        : 1
                }}
            >
                {loading ? 'Evaluating...' : 'Submit for AI Evaluation'}
            </button>
        </form>
    )
}

export default SelfRateForm
