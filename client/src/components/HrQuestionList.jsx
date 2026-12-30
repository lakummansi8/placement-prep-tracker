
import { useState } from 'react'
import { Plus, X, Check } from 'lucide-react'

const commonQuestions = [
    'Tell me about yourself.',
    'Tell me about a challenge you faced.',
    'Describe a problem you solved.',
    'Tell me about a time you worked in a team.',
    'Describe a time you showed leadership.',
    'Tell me about a mistake you made and what you learned.',
    'Tell me about a time you handled pressure.',
    'Describe a time you had to meet a deadline.',
    'Tell me about a time you took initiative.',
    'Tell me about a time you adapted to change.',
    'Describe a conflict you handled.',
    'Tell me about an achievement you are proud of.'
]

const HrQuestionList = ({
    selectedQuestions = [],
    linkedQuestions = [],
    onChange
}) => {
    const [customQuestion, setCustomQuestion] = useState('')

    const toggleQuestion = (question) => {
        const updatedQuestions = selectedQuestions.includes(question)
            ? selectedQuestions.filter(item => item !== question)
            : [...selectedQuestions, question]

        onChange(updatedQuestions)
    }

    const addCustomQuestion = () => {
        const question = customQuestion.trim()

        if (!question) return

        const exists = [
            ...commonQuestions,
            ...linkedQuestions,
            ...selectedQuestions
        ].some(item => item.toLowerCase() === question.toLowerCase())

        if (exists) {
            setCustomQuestion('')
            return
        }

        onChange([...selectedQuestions, question])
        setCustomQuestion('')
    }

    const removeQuestion = (question) => {
        onChange(selectedQuestions.filter(item => item !== question))
    }

    const allQuestions = [
        ...new Set([
            ...commonQuestions,
            ...linkedQuestions,
            ...selectedQuestions
        ])
    ]

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
        }}>
            <div>
                <h3 style={{
                    color: '#F1ECF8',
                    fontSize: '16px',
                    margin: '0 0 5px'
                }}>
                    Link HR Questions
                </h3>

                <p style={{
                    color: '#AFA4BE',
                    fontSize: '12px',
                    lineHeight: 1.6,
                    margin: 0
                }}>
                    Select the interview questions this experience can help you answer.
                    Green means at least one saved story is linked.
                </p>
            </div>

            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
            }}>
                {allQuestions.map(question => {
                    const selected = selectedQuestions.includes(question)
                    const linked = selected || linkedQuestions.includes(question)

                    return (
                        <button
                            key={question}
                            type="button"
                            onClick={() => toggleQuestion(question)}
                            aria-pressed={selected}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                width: '100%',
                                padding: '11px 12px',
                                textAlign: 'left',
                                background: linked
                                    ? 'rgba(168,216,203,0.09)'
                                    : 'rgba(242,139,157,0.045)',
                                border: linked
                                    ? '1px solid rgba(168,216,203,0.4)'
                                    : '1px solid rgba(242,139,157,0.27)',
                                borderRadius: '10px',
                                color: '#E9E1F3',
                                cursor: 'pointer',
                                fontSize: '12px',
                                lineHeight: 1.5,
                                transition: 'background 0.2s, border 0.2s'
                            }}
                        >
                            <span style={{
                                width: '20px',
                                height: '20px',
                                minWidth: '20px',
                                borderRadius: '6px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: linked
                                    ? '1px solid #A8D8CB'
                                    : '1px solid #F28B9D',
                                background: selected
                                    ? '#A8D8CB'
                                    : 'transparent',
                                color: '#211B32'
                            }}>
                                {selected && (
                                    <Check size={13} strokeWidth={3} />
                                )}
                            </span>

                            <span style={{
                                flex: 1,
                                overflowWrap: 'anywhere'
                            }}>
                                {question}
                            </span>

                            <span style={{
                                color: linked ? '#A8D8CB' : '#F28B9D',
                                fontSize: '10px',
                                fontWeight: '700',
                                flexShrink: 0
                            }}>
                                {linked ? 'LINKED' : 'NO STORY'}
                            </span>
                        </button>
                    )
                })}
            </div>

            <div style={{
                display: 'flex',
                gap: '9px',
                flexWrap: 'wrap'
            }}>
                <input
                    type="text"
                    value={customQuestion}
                    onChange={event => setCustomQuestion(event.target.value)}
                    onKeyDown={event => {
                        if (event.key === 'Enter') {
                            event.preventDefault()
                            addCustomQuestion()
                        }
                    }}
                    placeholder="Add your own HR question..."
                    maxLength={300}
                    style={{
                        flex: 1,
                        minWidth: '180px',
                        padding: '11px 13px',
                        background: 'rgba(255,255,255,0.045)',
                        border: '1px solid rgba(184,160,232,0.24)',
                        borderRadius: '9px',
                        color: '#F1ECF8',
                        fontSize: '12px',
                        outline: 'none'
                    }}
                />

                <button
                    type="button"
                    onClick={addCustomQuestion}
                    disabled={!customQuestion.trim()}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '10px 15px',
                        background: '#B8A0E8',
                        color: '#211B32',
                        border: 'none',
                        borderRadius: '9px',
                        fontWeight: '750',
                        cursor: customQuestion.trim()
                            ? 'pointer'
                            : 'not-allowed',
                        opacity: customQuestion.trim() ? 1 : 0.5
                    }}
                >
                    <Plus size={15} />
                    Add
                </button>
            </div>

            {selectedQuestions.length > 0 && (
                <div style={{
                    padding: '13px',
                    background: 'rgba(168,216,203,0.065)',
                    border: '1px solid rgba(168,216,203,0.2)',
                    borderRadius: '10px'
                }}>
                    <p style={{
                        color: '#A8D8CB',
                        fontSize: '11px',
                        fontWeight: '800',
                        margin: '0 0 10px'
                    }}>
                        SELECTED FOR THIS STORY ({selectedQuestions.length})
                    </p>

                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '7px'
                    }}>
                        {selectedQuestions.map(question => (
                            <span
                                key={question}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 9px',
                                    borderRadius: '7px',
                                    background: 'rgba(168,216,203,0.1)',
                                    color: '#D7F1E8',
                                    fontSize: '11px',
                                    maxWidth: '100%',
                                    overflowWrap: 'anywhere'
                                }}
                            >
                                {question}

                                <button
                                    type="button"
                                    onClick={() => removeQuestion(question)}
                                    aria-label={`Remove ${question}`}
                                    style={{
                                        display: 'flex',
                                        padding: 0,
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#D7F1E8',
                                        cursor: 'pointer',
                                        flexShrink: 0
                                    }}
                                >
                                    <X size={13} />
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default HrQuestionList
