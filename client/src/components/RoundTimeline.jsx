
function RoundTimeline({ application }) {
    const rounds = application?.rounds || []

    if (rounds.length === 0) {
        return (
            <p style={{
                color: '#A99FBD',
                fontSize: '13px',
                marginTop: '12px'
            }}>
                No rounds added yet.
            </p>
        )
    }

    return (
        <div style={{
            marginTop: '16px',
            paddingLeft: '8px'
        }}>
            {rounds.map((round, index) => (
                <div
                    key={round._id || index}
                    style={{
                        display: 'flex',
                        gap: '14px',
                        marginBottom: '18px'
                    }}
                >
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                    }}>
                        <div style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: '#B8A0E8',
                            marginTop: '4px'
                        }} />

                        {index !== rounds.length - 1 && (
                            <div style={{
                                width: '2px',
                                flex: 1,
                                minHeight: '35px',
                                background: 'rgba(184, 160, 232, 0.25)',
                                marginTop: '5px'
                            }} />
                        )}
                    </div>

                    <div style={{ flex: 1 }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px'
                        }}>
                            <strong style={{
                                color: '#F0EAF8',
                                fontSize: '14px'
                            }}>
                                {round.name}
                            </strong>

                            <span style={{
                                fontSize: '11px',
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background:
                                    round.result === 'passed'
                                        ? 'rgba(110, 220, 170, 0.12)'
                                        : round.result === 'failed'
                                            ? 'rgba(255, 120, 140, 0.12)'
                                            : 'rgba(184, 160, 232, 0.12)',
                                color:
                                    round.result === 'passed'
                                        ? '#78DDB0'
                                        : round.result === 'failed'
                                            ? '#FF899F'
                                            : '#C8B5F0'
                            }}>
                                {round.result || 'pending'}
                            </span>
                        </div>

                        <p style={{
                            color: '#A99FBD',
                            fontSize: '12px',
                            marginTop: '5px'
                        }}>
                            {round.date
                                ? new Date(round.date).toLocaleDateString()
                                : 'Date not available'}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default RoundTimeline
