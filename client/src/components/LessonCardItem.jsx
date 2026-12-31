
const LessonCardItem = ({
    lesson,
    onEdit,
    onToggleDone,
    doneLoading
}) => {
    const actionButtonStyle = {
        padding: '9px 15px',
        borderRadius: '9px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer'
    }

    const isDone = lesson.done === true

    const companyName =
        lesson.companyId?.name || 'Unknown Company'

    const companyRole =
        lesson.companyId?.role || ''

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            padding: '20px',
            background: 'rgba(48,40,63,0.75)',
            border: isDone
                ? '1px solid rgba(168,216,203,0.25)'
                : '1px solid rgba(184,160,232,0.15)',
            borderRadius: '14px',
            transition: 'border-color 0.2s ease'
        }}>

            {/* Company and Status */}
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
                        margin: '0 0 8px',
                        overflowWrap: 'anywhere'
                    }}>
                        {companyName}
                    </h3>

                    {companyRole && (
                        <p style={{
                            color: '#B8A0E8',
                            fontSize: '13px',
                            margin: '0 0 8px'
                        }}>
                            Role: {companyRole}
                        </p>
                    )}

                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '13px',
                        margin: 0
                    }}>
                        Interview Round: {lesson.round}
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}>
                    <span style={{
                        color: isDone ? '#A8D8CB' : '#D5A5CB',
                        background: isDone
                            ? 'rgba(168,216,203,0.12)'
                            : 'rgba(213,165,203,0.12)',
                        padding: '7px 13px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap'
                    }}>
                        {isDone ? 'Completed' : 'Not Completed'}
                    </span>

                    {!isDone && (
                        <button
                            type="button"
                            onClick={() => onEdit(lesson)}
                            style={{
                                ...actionButtonStyle,
                                background: 'rgba(184,160,232,0.12)',
                                color: '#B8A0E8',
                                border: '1px solid rgba(184,160,232,0.3)'
                            }}
                        >
                            Edit
                        </button>
                    )}
                </div>
            </div>

            {/* Rejection Reason */}
            <div style={{
                padding: '15px',
                background: 'rgba(213,165,203,0.07)',
                border: '1px solid rgba(213,165,203,0.18)',
                borderRadius: '10px'
            }}>
                <h4 style={{
                    color: '#D5A5CB',
                    fontSize: '14px',
                    margin: '0 0 10px'
                }}>
                    Why was I rejected?
                </h4>

                <p style={{
                    color: '#E0D8EB',
                    fontSize: '13px',
                    lineHeight: '1.7',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    margin: 0
                }}>
                    {lesson.reason}
                </p>
            </div>

            {/* Next Improvement Step */}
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
                    What should I improve?
                </h4>

                <p style={{
                    color: '#E0D8EB',
                    fontSize: '13px',
                    lineHeight: '1.7',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    margin: 0
                }}>
                    {lesson.nextStep}
                </p>
            </div>

            {/* Completion Action */}
            <div style={{
                borderTop: '1px solid rgba(184,160,232,0.12)',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'flex-start'
            }}>
                <button
                    type="button"
                    onClick={() => onToggleDone(lesson)}
                    disabled={doneLoading}
                    style={{
                        ...actionButtonStyle,
                        background: isDone
                            ? 'rgba(213,165,203,0.10)'
                            : 'rgba(168,216,203,0.10)',
                        color: isDone ? '#D5A5CB' : '#A8D8CB',
                        border: isDone
                            ? '1px solid rgba(213,165,203,0.3)'
                            : '1px solid rgba(168,216,203,0.3)',
                        cursor: doneLoading ? 'not-allowed' : 'pointer',
                        opacity: doneLoading ? 0.6 : 1
                    }}
                >
                    {doneLoading
                        ? 'Updating...'
                        : isDone
                            ? 'Mark as Not Done'
                            : 'Mark as Done'}
                </button>
            </div>
        </div>
    )
}

export default LessonCardItem
