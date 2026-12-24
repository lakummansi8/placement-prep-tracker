
const WeakTopicList = ({ topics = [] }) => {
    const weakTopics = topics.filter(
        topic => !topic.insufficientData && topic.strength < 60
    )

    const insufficientTopics = topics.filter(
        topic => topic.insufficientData
    )

    return (
        <div
            style={{
                background: '#30283F',
                border: '1px solid rgba(184,160,232,0.18)',
                borderRadius: '16px',
                padding: '25px'
            }}
        >
            <h3 style={{
                color: '#F0EAF7',
                margin: '0 0 6px',
                fontSize: '17px'
            }}>
                Weak Topics
            </h3>

            <p style={{
                color: '#BDB0D0',
                fontSize: '12px',
                margin: '0 0 20px'
            }}>
                Topics with strength below 60% need more practice.
            </p>

            {weakTopics.length === 0 && insufficientTopics.length === 0 && (
                <p style={{
                    color: '#A8D8CB',
                    fontSize: '13px'
                }}>
                    No weak topics found. Keep practising!
                </p>
            )}

            {weakTopics.map((topic, index) => (
                <div
                    key={`${topic.name}-${index}`}
                    style={{
                        padding: '13px',
                        marginBottom: '12px',
                        borderRadius: '10px',
                        background: 'rgba(242,139,157,0.07)',
                        border: '1px solid rgba(242,139,157,0.17)'
                    }}
                >
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '10px',
                        marginBottom: '9px'
                    }}>
                        <strong style={{
                            color: '#F0EAF7',
                            fontSize: '13px'
                        }}>
                            {topic.name}
                        </strong>

                        <span style={{
                            color: '#F28B9D',
                            fontSize: '12px',
                            fontWeight: '700'
                        }}>
                            {topic.strength}%
                        </span>
                    </div>

                    <div style={{
                        height: '7px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.08)',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            width: `${Math.min(100, Math.max(0, topic.strength))}%`,
                            height: '100%',
                            borderRadius: '10px',
                            background: '#F28B9D'
                        }} />
                    </div>

                    <p style={{
                        color: '#BDB0D0',
                        fontSize: '11px',
                        margin: '8px 0 0'
                    }}>
                        Weight: {topic.weight}/5 · Questions: {topic.questionCount}
                    </p>
                </div>
            ))}

            {insufficientTopics.map((topic, index) => (
                <div
                    key={`missing-${topic.name}-${index}`}
                    style={{
                        padding: '12px',
                        marginBottom: '10px',
                        borderRadius: '10px',
                        background: 'rgba(244,198,106,0.07)',
                        border: '1px solid rgba(244,198,106,0.2)'
                    }}
                >
                    <strong style={{
                        color: '#F4C66A',
                        fontSize: '13px'
                    }}>
                        {topic.name}
                    </strong>

                    <p style={{
                        color: '#BDB0D0',
                        fontSize: '11px',
                        margin: '5px 0 0'
                    }}>
                        Not enough data — no matching solved questions found.
                    </p>
                </div>
            ))}
        </div>
    )
}

export default WeakTopicList
