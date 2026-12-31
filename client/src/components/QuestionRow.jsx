
import { useEffect, useState } from 'react'
import TagChip from './TagChip'
import NoteMark from './NoteMark'
import SelectBox from './SelectBox'

const QuestionRow = ({
    question,
    onEdit,
    onDelete,
    onMarkWeak,
    weakLoading,
    tags = [],
    onSaveTags,
    savingTags = false,
    selected = false,
    onSelect,
    onOpenNote,
    bulkDeleting = false
}) => {
    const [selectedTagIds, setSelectedTagIds] = useState(
        (question.tags || []).map(tag => String(tag._id))
    )

    useEffect(() => {
        setSelectedTagIds(
            (question.tags || []).map(tag => String(tag._id))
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
    const difficultyStyle =
        difficultyColors[difficulty] || difficultyColors.easy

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
        cursor: 'pointer',
        whiteSpace: 'nowrap'
    }

    const handleTagChange = (tagId) => {
        setSelectedTagIds(previous =>
            previous.includes(String(tagId))
                ? previous.filter(id => id !== String(tagId))
                : [...previous, String(tagId)]
        )
    }

    const handleSaveTags = () => {
        if (onSaveTags) {
            onSaveTags(question, selectedTagIds)
        }
    }

    return (
        <div style={{
            width: '100%',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '17px',
            padding: '20px',
            boxSizing: 'border-box',
            background: 'linear-gradient(145deg, rgba(48,40,63,0.92), rgba(39,32,53,0.96))',
            border: selected
                ? '1px solid rgba(184,160,232,0.75)'
                : '1px solid rgba(184,160,232,0.20)',
            borderRadius: '16px',
            boxShadow: selected
                ? '0 0 18px rgba(184,160,232,0.10)'
                : '0 5px 18px rgba(0,0,0,0.10)',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
        }}>

            {/* Top row: selection and private note */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                paddingBottom: '13px',
                borderBottom: '1px solid rgba(184,160,232,0.12)'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    minWidth: 0
                }}>
                    <SelectBox
                        checked={selected}
                        onChange={onSelect}
                        disabled={bulkDeleting}
                        label={`Select ${question.title}`}
                    />

                    <span style={{
                        color: '#AFA4BE',
                        fontSize: '12px',
                        fontWeight: '600'
                    }}>
                        Select question
                    </span>
                </div>

                <NoteMark
                    hasNote={Boolean(question.hasStickyNote)}
                    onClick={onOpenNote}
                />
            </div>

            {/* Question title and actions */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '16px'
            }}>
                <div style={{
                    flex: '1 1 220px',
                    minWidth: 0
                }}>
                    <h3 style={{
                        color: '#F1ECF8',
                        fontSize: '18px',
                        fontWeight: '700',
                        lineHeight: '1.45',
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
                    gap: '9px'
                }}>
                    <span style={{
                        color: difficultyStyle.color,
                        background: difficultyStyle.background,
                        padding: '8px 13px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '700',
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
                                fontSize: '13px',
                                fontWeight: '600',
                                padding: '9px 13px',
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

            {/* Problem Description */}
            {question.problemDescription?.trim() && (
                <div style={{
                    padding: '16px',
                    background: 'rgba(184,160,232,0.07)',
                    border: '1px solid rgba(184,160,232,0.18)',
                    borderRadius: '11px'
                }}>
                    <h4 style={{
                        color: '#B8A0E8',
                        fontSize: '14px',
                        fontWeight: '700',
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
                padding: '16px',
                background: 'rgba(184,160,232,0.06)',
                border: '1px solid rgba(184,160,232,0.16)',
                borderRadius: '11px'
            }}>
                <h4 style={{
                    color: '#B8A0E8',
                    fontSize: '14px',
                    fontWeight: '700',
                    margin: '0 0 13px'
                }}>
                    Colour Tags
                </h4>

                {question.tags?.length > 0 && (
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginBottom: '13px'
                    }}>
                        {question.tags.map(tag => (
                            <TagChip
                                key={tag._id}
                                tag={tag}
                            />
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
                            gap: '12px 18px'
                        }}>
                            {tags.map(tag => (
                                <label
                                    key={tag._id}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        color: '#E0D8EB',
                                        fontSize: '13px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedTagIds.includes(String(tag._id))}
                                        onChange={() => handleTagChange(tag._id)}
                                        disabled={savingTags}
                                        style={{
                                            accentColor: '#B8A0E8',
                                            width: '15px',
                                            height: '15px',
                                            cursor: 'pointer'
                                        }}
                                    />

                                    <span style={{
                                        width: '10px',
                                        height: '10px',
                                        minWidth: '10px',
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
                                marginTop: '16px',
                                background: 'rgba(168,216,203,0.12)',
                                color: '#A8D8CB',
                                border: '1px solid rgba(168,216,203,0.3)',
                                opacity: savingTags ? 0.6 : 1,
                                cursor: savingTags ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {savingTags ? 'Saving...' : 'Save Tags'}
                        </button>
                    </>
                )}
            </div>

            {/* Mark as Weak */}
            <div style={{
                borderTop: '1px solid rgba(184,160,232,0.12)',
                paddingTop: '15px',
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
                        color: isMarkedWeak
                            ? '#A8D8CB'
                            : '#D5A5CB',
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
