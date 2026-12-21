
const TopicChart = ({ topics = [] }) => {
    return (
        <div style={{
            background: '#30283F',
            padding: '22px',
            borderRadius: '15px',
            border: '1px solid rgba(184,160,232,0.15)'
        }}>
            <h3 style={{
                color: '#E9E1F2',
                margin: '0 0 22px'
            }}>
                Topic Strength
            </h3>

            {topics.length === 0 ? (
                <p style={{
                    color: '#A99CB8',
                    fontSize: '13px'
                }}>
                    No topic statistics available yet.
                </p>
            ) : (
                topics.map((topic, index) => {
                    const percentage = Math.max(
                        0,
                        Math.min(100, Number(topic.strength ?? topic.percentage ?? 0))
                    )

                    return (
                        <div key={topic._id || topic.topic || index}
                            style={{ marginBottom: '20px' }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                gap: '10px',
                                marginBottom: '8px'
                            }}>
                                <span style={{
                                    color: '#D8CDE8',
                                    fontSize: '13px'
                                }}>
                                    {topic.topic || topic.name || 'Unknown topic'}
                                </span>

                                <span style={{
                                    color: '#B8A0E8',
                                    fontSize: '12px'
                                }}>
                                    {percentage}%
                                </span>
                            </div>

                            <div style={{
                                width: '100%',
                                height: '8px',
                                background: '#453B55',
                                borderRadius: '10px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${percentage}%`,
                                    height: '100%',
                                    background: 'linear-gradient(90deg, #B8A0E8, #A8D8CB)',
                                    borderRadius: '10px'
                                }} />
                            </div>
                        </div>
                    )
                })
            )}
        </div>
    )
}

export default TopicChart
