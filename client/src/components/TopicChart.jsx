
const TopicChart = ({ topics = [] }) => {

    const sortedTopics = [...topics].sort(
        (a, b) => Number(a.solved || 0) - Number(b.solved || 0)
    )

    const maxSolved = Math.max(
        1,
        ...sortedTopics.map(topic => Number(topic.solved || 0))
    )

    return (
        <div className="aurora-panel">

            <div className="panel-heading">
                <div>
                    <span className="panel-eyebrow">
                        YOUR PERFORMANCE
                    </span>

                    <h3>Topic Strength</h3>

                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '12px',
                        marginTop: '6px'
                    }}>
                        Weakest topics appear first
                    </p>
                </div>
            </div>

            {sortedTopics.length === 0 ? (

                <div className="empty-state">
                    <div className="empty-icon">◎</div>

                    <p>No topic data yet</p>

                    <span>
                        Solve questions to start tracking topic strength.
                    </span>
                </div>

            ) : (

                <div className="topic-list">

                    {sortedTopics.map((topic, index) => {

                        const solved = Number(topic.solved || 0)

                        const percentage = Math.round(
                            (solved / maxSolved) * 100
                        )

                        return (
                            <div
                                className="topic-item"
                                key={topic.topic}
                            >

                                <div className="topic-label-row">

                                    <span>
                                        {index + 1}. {topic.topic}
                                    </span>

                                    <strong>
                                        {solved} {solved === 1 ? 'question' : 'questions'}
                                    </strong>

                                </div>

                                <div className="topic-track">

                                    <div
                                        className="topic-progress"
                                        style={{
                                            width: `${percentage}%`
                                        }}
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
