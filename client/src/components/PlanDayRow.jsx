
const PlanDayRow = ({ item, onChange, onDelete }) => {
    return (
        <div style={{
            padding: '16px',
            marginBottom: '12px',
            borderRadius: '12px',
            background: 'rgba(196, 181, 253, 0.06)',
            border: '1px solid rgba(196, 181, 253, 0.18)'
        }}>
            <div style={{
                color: '#c4b5fd',
                fontWeight: '600',
                marginBottom: '12px'
            }}>
                Day {item.day}
            </div>

            <label style={{
                display: 'block',
                color: '#cbd5e1',
                fontSize: '13px',
                marginBottom: '6px'
            }}>
                Topic
            </label>

            <input
                type="text"
                value={item.topic}
                onChange={(e) => onChange(item.day, 'topic', e.target.value)}
                maxLength={100}
                style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(196,181,253,0.25)',
                    background: '#211b35',
                    color: '#fff',
                    marginBottom: '12px',
                    boxSizing: 'border-box'
                }}
            />

            <label style={{
                display: 'block',
                color: '#cbd5e1',
                fontSize: '13px',
                marginBottom: '6px'
            }}>
                Task
            </label>

            <textarea
                value={item.task}
                onChange={(e) => onChange(item.day, 'task', e.target.value)}
                maxLength={1000}
                rows={3}
                style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(196,181,253,0.25)',
                    background: '#211b35',
                    color: '#fff',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                }}
            />

            {onDelete && (
                <button
                    type="button"
                    onClick={() => onDelete(item.day)}
                    style={{
                        marginTop: '10px',
                        padding: '7px 12px',
                        borderRadius: '7px',
                        border: '1px solid rgba(251,113,133,0.4)',
                        background: 'transparent',
                        color: '#fda4af',
                        cursor: 'pointer'
                    }}
                >
                    Remove day
                </button>
            )}
        </div>
    )
}

export default PlanDayRow
