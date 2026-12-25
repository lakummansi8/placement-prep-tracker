
const LockedMessage = () => {
    return (
        <div style={{
            background: 'rgba(251, 113, 133, 0.12)',
            border: '1px solid rgba(251, 113, 133, 0.4)',
            color: '#fda4af',
            padding: '14px 18px',
            borderRadius: '12px',
            marginBottom: '16px',
            fontSize: '14px',
            lineHeight: '1.5'
        }}>
            <strong>Account temporarily locked</strong>
            <p style={{ margin: '6px 0 0' }}>
                Try again in 15 minutes.
            </p>
        </div>
    )
}

export default LockedMessage
