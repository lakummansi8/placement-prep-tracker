
const SkillNodeCard = ({ node, onEdit }) => {
    const {
        topic,
        solvedCount = 0,
        targetCount = 5,
        progress = 0,
        unlocked,
        completed,
        needs = []
    } = node

    const accent = completed
        ? '#A8D8CB'
        : unlocked
            ? '#B8A0E8'
            : '#A99CB8'

    const status = completed
        ? 'Completed'
        : unlocked
            ? 'Unlocked'
            : 'Locked'

    const safeProgress = Math.min(100, Math.max(0, Number(progress) || 0))

    return (
        <div style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: 'clamp(16px, 3vw, 25px)',
            borderRadius: '16px',
            background: completed
                ? 'linear-gradient(110deg, rgba(48,85,76,0.35), rgba(42,34,59,0.65))'
                : 'linear-gradient(110deg, rgba(65,51,84,0.75), rgba(42,34,59,0.55))',
            border: `1px solid ${completed ? 'rgba(168,216,203,0.3)' : 'rgba(184,160,232,0.22)'}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
            gap: '24px',
            alignItems: 'center'
        }}>

            {/* Topic information */}
            <div style={{ minWidth: 0 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '15px'
                }}>
                    <div style={{
                        width: '43px',
                        height: '43px',
                        minWidth: '43px',
                        borderRadius: '12px',
                        background: `${accent}20`,
                        color: accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        fontWeight: '700'
                    }}>
                        {completed ? '✓' : unlocked ? '◆' : '⌑'}
                    </div>

                    <div style={{ minWidth: 0 }}>
                        <h3 style={{
                            color: '#F0EAF7',
                            fontSize: '19px',
                            margin: '0 0 5px',
                            overflowWrap: 'anywhere'
                        }}>
                            {topic}
                        </h3>

                        <span style={{
                            color: accent,
                            fontSize: '11px',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            letterSpacing: '0.8px'
                        }}>
                            {status}
                        </span>
                    </div>
                </div>

                <p style={{
                    color: '#BDB0D0',
                    fontSize: '13px',
                    margin: '0 0 18px',
                    lineHeight: '1.6'
                }}>
                    {completed
                        ? 'Great work! You have completed this learning goal.'
                        : unlocked
                            ? 'Keep practising and save more questions to complete this topic.'
                            : 'Complete the earlier topics to unlock this topic.'}
                </p>

                {/* Topics to complete first */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    <span style={{
                        color: '#A99CB8',
                        fontSize: '12px',
                        fontWeight: '600'
                    }}>
                        Topics to Complete First:
                    </span>

                    {needs.length > 0 ? (
                        needs.map(item => (
                            <span key={item} style={{
                                padding: '5px 10px',
                                borderRadius: '20px',
                                background: 'rgba(184,160,232,0.12)',
                                color: '#D5C0F5',
                                fontSize: '11px',
                                overflowWrap: 'anywhere'
                            }}>
                                {item}
                            </span>
                        ))
                    ) : (
                        <span style={{
                            color: '#A8D8CB',
                            fontSize: '11px'
                        }}>
                            No prerequisites
                        </span>
                    )}
                </div>

                {/* Completed topics cannot be edited */}
                {!completed && (
                    <button
                        type="button"
                        onClick={() => onEdit?.(node)}
                        style={{
                            marginTop: '20px',
                            padding: '10px 18px',
                            borderRadius: '9px',
                            background: 'rgba(184,160,232,0.15)',
                            border: '1px solid rgba(184,160,232,0.35)',
                            color: '#D8C8F2',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            transition: 'background 0.2s ease'
                        }}
                    >
                        ✎ Edit Topic
                    </button>
                )}

                {completed && (
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        marginTop: '20px',
                        padding: '9px 13px',
                        borderRadius: '9px',
                        background: 'rgba(168,216,203,0.09)',
                        border: '1px solid rgba(168,216,203,0.2)',
                        color: '#A8D8CB',
                        fontSize: '12px',
                        fontWeight: '700'
                    }}>
                        ✓ Goal achieved
                    </div>
                )}
            </div>

            {/* Progress information */}
            <div style={{
                width: '100%',
                minWidth: 0
            }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '12px'
                }}>
                    <span style={{
                        color: '#D5C9E8',
                        fontSize: '13px',
                        fontWeight: '600'
                    }}>
                        Question Progress
                    </span>

                    <strong style={{
                        color: accent,
                        fontSize: '18px'
                    }}>
                        {safeProgress}%
                    </strong>
                </div>

                <div style={{
                    width: '100%',
                    height: '10px',
                    background: 'rgba(255,255,255,0.09)',
                    borderRadius: '20px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        width: `${safeProgress}%`,
                        height: '100%',
                        background: `linear-gradient(90deg, ${accent}, #D5A5CB)`,
                        borderRadius: '20px',
                        transition: 'width 0.4s ease'
                    }} />
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '13px'
                }}>
                    <span style={{
                        color: '#A99CB8',
                        fontSize: '12px'
                    }}>
                        Questions saved
                    </span>

                    <strong style={{
                        color: '#F0EAF7',
                        fontSize: '13px'
                    }}>
                        {solvedCount} / {targetCount}
                    </strong>
                </div>
            </div>
        </div>
    )
}

export default SkillNodeCard
