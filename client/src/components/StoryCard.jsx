
function StoryCard({ story, onHelpful, helpfulLoading }) {
    const alreadyHelpful = story.helpful?.some(
        id => String(id) === String(story.currentUserId)
    )

    return (
        <div
            style={{
                background: 'rgba(184,160,232,0.06)',
                border: '1px solid rgba(184,160,232,0.18)',
                borderRadius: '16px',
                padding: '22px',
                marginBottom: '18px',
                color: '#F0EAF7'
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}
            >
                <div>
                    <h3 style={{ margin: '0 0 6px', color: '#B8A0E8' }}>
                        {story.company}
                    </h3>
                    <p style={{ margin: 0, color: '#D8CDEB' }}>
                        {story.role}
                    </p>
                </div>

                <span
                    style={{
                        color: '#A8D8CB',
                        fontSize: '13px'
                    }}
                >
                    {story.anonymous
                        ? 'Anonymous student'
                        : story.writerName || 'Student'}
                </span>
            </div>

            <div style={{ marginTop: '18px' }}>
                <h4 style={{ color: '#D5A5CB' }}>Interview rounds</h4>

                {story.rounds?.map((round, index) => (
                    <div
                        key={round._id || index}
                        style={{
                            padding: '12px',
                            marginBottom: '10px',
                            borderRadius: '10px',
                            background: 'rgba(184,160,232,0.05)'
                        }}
                    >
                        <strong>{round.name}</strong>

                        <ul style={{ paddingLeft: '20px', color: '#D8CDEB' }}>
                            {round.asked?.map((question, questionIndex) => (
                                <li key={questionIndex} style={{ marginTop: '6px' }}>
                                    {question}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '16px' }}>
                <strong style={{ color: '#D5A5CB' }}>
                    Interview result:
                </strong>
                <span style={{ marginLeft: '8px' }}>
                    {story.result}
                </span>
            </div>

            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    marginTop: '20px'
                }}
            >
                <button
                    type="button"
                    onClick={() => onHelpful(story._id)}
                    disabled={helpfulLoading || alreadyHelpful}
                    style={{
                        padding: '9px 15px',
                        borderRadius: '9px',
                        border: '1px solid rgba(184,160,232,0.3)',
                        background: alreadyHelpful
                            ? 'rgba(168,216,203,0.15)'
                            : 'rgba(184,160,232,0.12)',
                        color: alreadyHelpful ? '#A8D8CB' : '#B8A0E8',
                        cursor: alreadyHelpful || helpfulLoading
                            ? 'not-allowed'
                            : 'pointer'
                    }}
                >
                    {alreadyHelpful ? '✓ Helpful' : '♡ Mark Helpful'}
                </button>

                <span style={{ color: '#B8A0E8', fontSize: '13px' }}>
                    {story.helpful?.length || 0} helpful
                </span>
            </div>
        </div>
    )
}

export default StoryCard
