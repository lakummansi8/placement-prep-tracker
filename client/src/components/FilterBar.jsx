
const FilterBar = ({
    topics,
    selectedTopic,
    selectedDifficulty,
    onTopicChange,
    onDifficultyChange,
    onClear
}) => {

    const selectStyle = {
        width: '100%',
        padding: '12px 14px',
        background: '#30283F',
        color: '#F1ECF8',
        border: '1px solid rgba(184,160,232,0.25)',
        borderRadius: '10px',
        fontSize: '14px',
        outline: 'none',
        cursor: 'pointer'
    }

    return (
        <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'end',
            gap: '16px',
            padding: '20px',
            background: 'rgba(48,40,63,0.75)',
            border: '1px solid rgba(184,160,232,0.18)',
            borderRadius: '16px',
            marginBottom: '24px'
        }}>

            <div style={{
                flex: '1 1 180px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
            }}>
                <label style={{
                    color: '#D8CDE8',
                    fontSize: '14px',
                    fontWeight: '600'
                }}>
                    Filter by Topic
                </label>

                <select
                    value={selectedTopic}
                    onChange={(e) => onTopicChange(e.target.value)}
                    style={selectStyle}
                >
                    <option value="">All Topics</option>

                    {topics.map((topic) => (
                        <option key={topic} value={topic}>
                            {topic}
                        </option>
                    ))}
                </select>
            </div>

            <div style={{
                flex: '1 1 180px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
            }}>
                <label style={{
                    color: '#D8CDE8',
                    fontSize: '14px',
                    fontWeight: '600'
                }}>
                    Filter by Difficulty
                </label>

                <select
                    value={selectedDifficulty}
                    onChange={(e) => onDifficultyChange(e.target.value)}
                    style={selectStyle}
                >
                    <option value="">All Difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                </select>
            </div>

            <button
                type="button"
                onClick={onClear}
                style={{
                    padding: '12px 20px',
                    background: 'rgba(213,165,203,0.12)',
                    color: '#D5A5CB',
                    border: '1px solid rgba(213,165,203,0.3)',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                }}
            >
                Clear Filters
            </button>

        </div>
    )
}

export default FilterBar
