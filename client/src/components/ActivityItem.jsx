function ActivityItem({ activity }) {
    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        })
    }

    const getActionColor = (action) => {
        if (action === 'created') return '#6ee7b7'
        if (action === 'updated') return '#a78bfa'
        if (action === 'deleted') return '#fb7185'
        if (action === 'revised') return '#7dd3fc'
        return '#c4b5fd'
    }

    return (
        <div className="activity-item">
            <div
                className="activity-dot"
                style={{ background: getActionColor(activity.action) }}
            />

            <div className="activity-content">
                <div className="activity-heading">
                    <strong>
                        {activity.action?.charAt(0).toUpperCase() +
                            activity.action?.slice(1)} {activity.entity}
                    </strong>

                    <span>{formatDate(activity.createdAt)}</span>
                </div>

                {activity.before && activity.after && (
                    <div className="activity-changes">
                        {Object.keys(activity.after).map((key) => {
                            const oldValue = activity.before[key]
                            const newValue = activity.after[key]

                            if (
                                JSON.stringify(oldValue) ===
                                JSON.stringify(newValue)
                            ) {
                                return null
                            }

                            return (
                                <p key={key}>
                                    <strong>{key}:</strong>{' '}
                                    <span>{String(oldValue ?? 'Empty')}</span>
                                    {' → '}
                                    <span>{String(newValue ?? 'Empty')}</span>
                                </p>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default ActivityItem