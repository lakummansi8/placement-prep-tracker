
import { useEffect, useState } from 'react'
import TagChip from './TagChip'

const QuestionRow = ({
    question,
    onEdit,
    onDelete,
    onMarkWeak,
    weakLoading,
    tags = [],
    onSaveTags,
    savingTags = false
}) => {
    const [selectedTagIds, setSelectedTagIds] = useState(
        (question.tags || []).map(tag => tag._id)
    )

    useEffect(() => {
        setSelectedTagIds(
            (question.tags || []).map(tag => tag._id)
        )
    }, [question.tags])

    const difficultyColors = {
        easy: {
            color: '#A8D8CB',
            background: 'rgba(168,216,203,0.12)'
        },
        medium: {
            color: '#B8C9F0',
            background: 'rgba(184,201,240,0.12)'
        },
        hard: {
            color: '#D5A5CB',
            background: 'rgba(213,165,203,0.12)'
        }
    }

    const difficulty = question.difficulty?.toLowerCase() || 'easy'
    const difficultyStyle = difficultyColors[difficulty] || difficultyColors.easy

    const formattedDate = question.solvedOn
        ? new Date(question.solvedOn).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
        : 'Not available'

    const isMarkedWeak =
        question.revisitStage === 'first' ||
        question.revisitStage === 'second'

    const actionButtonStyle = {
        padding: '9px 15px',
        borderRadius: '9px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer'
    }

    const handleTagChange = (tagId) => {
        setSelectedTagIds(previous =>
            previous.includes(tagId)
                ? previous.filter(id => id !== tagId)
                : [...previous, tagId]
        )
    }

    const handleSaveTags = () => {
        if (onSaveTags) {
            onSaveTags(question, selectedTagIds)
        }
    }

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            padding: '20px',
            background: 'rgba(48,40,63,0.75)',
            border: '1px solid rgba(184,160,232,0.15)',
            borderRadius: '14px',
            transition: 'border-color 0.2s ease'
        }}>

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px'
            }}>

                <div style={{
                    flex: '1 1 200px',
                    minWidth: 0
                }}>
                    <h3 style={{
                        color: '#F1ECF8',
                        fontSize: '16px',
                        fontWeight: '600',
                        margin: '0 0 10px',
                        overflowWrap: 'anywhere'
                    }}>
                        {question.title}
                    </h3>

                    <p style={{
                        color: '#B8A0E8',
                        fontSize: '13px',
                        margin: '0 0 8px'
                    }}>
                        Topic: {question.topic || 'Not specified'}
                    </p>

                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '13px',
                        margin: 0
                    }}>
                        Solved on: {formattedDate}
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}>
                    <span style={{
                        color: difficultyStyle.color,
                        background: difficultyStyle.background,
                        padding: '7px 13px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                    }}>
                        {difficulty}
                    </span>

                    {question.link && (
                        <a
                            href={question.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                textDecoration: 'none',
                                color: '#B8A0E8',
                                fontSize: '14px',
                                fontWeight: '600',
                                padding: '9px 14px',
                                border: '1px solid rgba(184,160,232,0.3)',
                                borderRadius: '9px',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            Open Question ↗
                        </a>
                    )}

                    <button
                        type="button"
                        onClick={() => onEdit(question)}
                        style={{
                            ...actionButtonStyle,
                            background: 'rgba(184,160,232,0.12)',
                            color: '#B8A0E8',
                            border: '1px solid rgba(184,160,232,0.3)'
                        }}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => onDelete(question)}
                        style={{
                            ...actionButtonStyle,
                            background: 'rgba(213,165,203,0.10)',
                            color: '#D5A5CB',
                            border: '1px solid rgba(213,165,203,0.3)'
                        }}
                    >
                        Delete
                    </button>
                </div>
            </div>

            {question.problemDescription?.trim() && (
                <div style={{
                    padding: '15px',
                    background: 'rgba(184,160,232,0.07)',
                    border: '1px solid rgba(184,160,232,0.18)',
                    borderRadius: '10px'
                }}>
                    <h4 style={{
                        color: '#B8A0E8',
                        fontSize: '14px',
                        margin: '0 0 10px'
                    }}>
                        Problem Description
                    </h4>

                    <p style={{
                        color: '#E0D8EB',
                        fontSize: '13px',
                        lineHeight: '1.7',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'anywhere',
                        margin: 0
                    }}>
                        {question.problemDescription}
                    </p>
                </div>
            )}

            {/* Colour Tags */}
            <div style={{
                padding: '15px',
                background: 'rgba(184,160,232,0.06)',
                border: '1px solid rgba(184,160,232,0.16)',
                borderRadius: '10px'
            }}>
                <h4 style={{
                    color: '#B8A0E8',
                    fontSize: '14px',
                    margin: '0 0 12px'
                }}>
                    Colour Tags
                </h4>

                {question.tags?.length > 0 && (
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '12px'
                    }}>
                        {question.tags.map(tag => (
                            <TagChip key={tag._id} tag={tag} />
                        ))}
                    </div>
                )}

                {tags.length === 0 ? (
                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '13px',
                        margin: 0
                    }}>
                        No tags available. Create a tag in Tag Manager first.
                    </p>
                ) : (
                    <>
                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '12px'
                        }}>
                            {tags.map(tag => (
                                <label
                                    key={tag._id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '7px',
                                        color: '#E0D8EB',
                                        fontSize: '13px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedTagIds.includes(tag._id)}
                                        onChange={() => handleTagChange(tag._id)}
                                    />
                                    <span style={{
                                        width: '10px',
                                        height: '10px',
                                        borderRadius: '50%',
                                        background: tag.colour
                                    }} />
                                    {tag.name}
                                </label>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleSaveTags}
                            disabled={savingTags}
                            style={{
                                ...actionButtonStyle,
                                marginTop: '14px',
                                background: 'rgba(168,216,203,0.12)',
                                color: '#A8D8CB',
                                border: '1px solid rgba(168,216,203,0.3)',
                                opacity: savingTags ? 0.6 : 1
                            }}
                        >
                            {savingTags ? 'Saving...' : 'Save Tags'}
                        </button>
                    </>
                )}
            </div>

            <div style={{
                borderTop: '1px solid rgba(184,160,232,0.12)',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'flex-start'
            }}>
                <button
                    type="button"
                    onClick={() => onMarkWeak(question)}
                    disabled={isMarkedWeak || weakLoading}
                    style={{
                        ...actionButtonStyle,
                        background: isMarkedWeak
                            ? 'rgba(168,216,203,0.10)'
                            : 'rgba(213,165,203,0.12)',
                        color: isMarkedWeak ? '#A8D8CB' : '#D5A5CB',
                        border: isMarkedWeak
                            ? '1px solid rgba(168,216,203,0.25)'
                            : '1px solid rgba(213,165,203,0.3)',
                        cursor: isMarkedWeak || weakLoading
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: weakLoading ? 0.6 : 1
                    }}
                >
                    {weakLoading
                        ? 'Updating...'
                        : isMarkedWeak
                            ? 'Already Marked Weak'
                            : 'Mark as Weak'}
                </button>
            </div>

        </div>
    )
}

export default QuestionRow
