
import { useState } from 'react'

const StoryForm = ({ onSubmit, loading }) => {
    const [anonymous, setAnonymous] = useState(false)
    const [company, setCompany] = useState('')
    const [role, setRole] = useState('')
    const [rounds, setRounds] = useState([
        { name: '', asked: [''] }
    ])
    const [result, setResult] = useState('')

    const handleRoundChange = (index, field, value) => {
        const updatedRounds = [...rounds]
        updatedRounds[index][field] = value
        setRounds(updatedRounds)
    }

    const handleQuestionChange = (roundIndex, questionIndex, value) => {
        const updatedRounds = [...rounds]
        updatedRounds[roundIndex].asked[questionIndex] = value
        setRounds(updatedRounds)
    }

    const addQuestion = (roundIndex) => {
        const updatedRounds = [...rounds]
        updatedRounds[roundIndex].asked.push('')
        setRounds(updatedRounds)
    }

    const removeQuestion = (roundIndex, questionIndex) => {
        const updatedRounds = [...rounds]
        updatedRounds[roundIndex].asked =
            updatedRounds[roundIndex].asked.filter(
                (_, index) => index !== questionIndex
            )
        setRounds(updatedRounds)
    }

    const addRound = () => {
        setRounds([...rounds, { name: '', asked: [''] }])
    }

    const removeRound = (index) => {
        setRounds(rounds.filter((_, i) => i !== index))
    }

    const resetForm = () => {
        setAnonymous(false)
        setCompany('')
        setRole('')
        setRounds([{ name: '', asked: [''] }])
        setResult('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const storyData = {
            anonymous,
            company: company.trim(),
            role: role.trim(),
            rounds: rounds.map(round => ({
                name: round.name.trim(),
                asked: round.asked.map(question => question.trim())
                    .filter(Boolean)
            })),
            result: result.trim()
        }

        const success = await onSubmit(storyData)

        if (success) {
            resetForm()
        }
    }

    const inputStyle = {
        width: '100%',
        padding: '12px 14px',
        borderRadius: '9px',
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

    const buttonStyle = {
        padding: '9px 14px',
        borderRadius: '8px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer'
    }

    return (
        <section
            className="aurora-panel"
            style={{
                padding: '25px',
                borderRadius: '16px',
                marginBottom: '25px'
            }}
        >
            <p className="dashboard-eyebrow">SHARE YOUR EXPERIENCE</p>

            <h2 style={{ color: '#F0EAF7', margin: '8px 0 22px' }}>
                Share an Interview Story
            </h2>

            <form onSubmit={handleSubmit}>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                        gap: '18px'
                    }}
                >
                    <div>
                        <label style={labelStyle}>Company Name</label>
                        <input
                            style={inputStyle}
                            value={company}
                            onChange={e => setCompany(e.target.value)}
                            placeholder="e.g. TCS"
                            required
                        />
                    </div>

                    <div>
                        <label style={labelStyle}>Job Role</label>
                        <input
                            style={inputStyle}
                            value={role}
                            onChange={e => setRole(e.target.value)}
                            placeholder="e.g. Frontend Developer"
                            required
                        />
                    </div>
                </div>

                <div
                    style={{
                        marginTop: '22px',
                        padding: '18px',
                        borderRadius: '12px',
                        background: 'rgba(184,160,232,0.06)',
                        border: '1px solid rgba(184,160,232,0.17)'
                    }}
                >
                    <h3 style={{ color: '#F0EAF7', marginTop: 0 }}>
                        Interview Rounds
                    </h3>

                    {rounds.map((round, roundIndex) => (
                        <div
                            key={roundIndex}
                            style={{
                                marginBottom: '18px',
                                padding: '15px',
                                borderRadius: '10px',
                                background: 'rgba(255,255,255,0.035)'
                            }}
                        >
                            <label style={labelStyle}>
                                Round {roundIndex + 1} Name
                            </label>

                            <input
                                style={inputStyle}
                                value={round.name}
                                onChange={e =>
                                    handleRoundChange(
                                        roundIndex,
                                        'name',
                                        e.target.value
                                    )
                                }
                                placeholder="e.g. Technical Round"
                                required
                            />

                            <p style={{
                                color: '#D5C9E8',
                                fontSize: '13px',
                                fontWeight: '600',
                                marginTop: '16px'
                            }}>
                                Questions Asked
                            </p>

                            {round.asked.map((question, questionIndex) => (
                                <div
                                    key={questionIndex}
                                    style={{
                                        display: 'flex',
                                        gap: '8px',
                                        marginBottom: '10px'
                                    }}
                                >
                                    <input
                                        style={inputStyle}
                                        value={question}
                                        onChange={e =>
                                            handleQuestionChange(
                                                roundIndex,
                                                questionIndex,
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter interview question"
                                        required
                                    />

                                    {round.asked.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeQuestion(
                                                    roundIndex,
                                                    questionIndex
                                                )
                                            }
                                            style={{
                                                ...buttonStyle,
                                                border: '1px solid rgba(242,139,157,0.3)',
                                                background: 'transparent',
                                                color: '#F28B9D'
                                            }}
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            ))}

                            <button
                                type="button"
                                onClick={() => addQuestion(roundIndex)}
                                style={{
                                    ...buttonStyle,
                                    border: '1px solid rgba(184,160,232,0.3)',
                                    background: 'transparent',
                                    color: '#B8A0E8'
                                }}
                            >
                                + Add Question
                            </button>

                            {rounds.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeRound(roundIndex)}
                                    style={{
                                        ...buttonStyle,
                                        marginLeft: '10px',
                                        border: '1px solid rgba(242,139,157,0.3)',
                                        background: 'transparent',
                                        color: '#F28B9D'
                                    }}
                                >
                                    Remove Round
                                </button>
                            )}
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addRound}
                        style={{
                            ...buttonStyle,
                            border: '1px solid rgba(184,160,232,0.3)',
                            background: 'rgba(184,160,232,0.1)',
                            color: '#B8A0E8'
                        }}
                    >
                        + Add Interview Round
                    </button>
                </div>

                <div style={{ marginTop: '20px' }}>
                    <label style={labelStyle}>Interview Result</label>

                    <textarea
                        style={{
                            ...inputStyle,
                            minHeight: '85px',
                            resize: 'vertical'
                        }}
                        value={result}
                        onChange={e => setResult(e.target.value)}
                        placeholder="e.g. Selected, Rejected, Waiting for result..."
                        required
                    />
                </div>

                <label
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        marginTop: '20px',
                        color: '#D5C9E8',
                        fontSize: '14px',
                        cursor: 'pointer',
                        width: 'fit-content'
                    }}
                >
                    <input
                        type="checkbox"
                        checked={anonymous}
                        onChange={e => setAnonymous(e.target.checked)}
                        style={{
                            width: '16px',
                            height: '16px',
                            cursor: 'pointer',
                            accentColor: '#B8A0E8'
                        }}
                    />

                    Share anonymously
                </label>

                <div style={{ marginTop: '22px' }}>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...buttonStyle,
                            padding: '12px 22px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                            color: '#211B32',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Sharing...' : 'Share Story'}
                    </button>
                </div>
            </form>
        </section>
    )
}

export default StoryForm
