
const TopicChart = ({ topics = [] }) => {
    return (
        <div className="aurora-panel">
            <div className="panel-heading">
                <div>
                    <span className="panel-eyebrow">YOUR PERFORMANCE</span>
                    <h3>Topic Strength</h3>
                </div>
            </div>

            {topics.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">◎</div>
                    <p>No topic data yet</p>
                    <span>Solve questions to start tracking topic strength.</span>
                </div>
            ) : (
                <div className="topic-list">
                    {topics.map((topic, index) => {
                        const percentage = Math.max(
                            0,
                            Math.min(
                                100,
                                Number(
                                    topic.strength ??
                                    topic.percentage ??
                                    0
                                )
                            )
                        )

                        return (
                            <div
                                className="topic-item"
                                key={topic._id || topic.topic || index}
                            >
                                <div className="topic-label-row">
                                    <span>
                                        {topic.topic || topic.name || 'Unknown topic'}
                                    </span>

                                    <strong>{percentage}%</strong>
                                </div>

                                <div className="topic-track">
                                    <div
                                        className="topic-progress"
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default TopicChart
