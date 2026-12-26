const AiError = ({
    message = 'AI is not available now. Please try again.',
    onRetry
}) => {
    return (
        <div style={{
            padding: '14px 16px',
            borderRadius: '10px',
            background: 'rgba(251, 113, 133, 0.12)',
            border: '1px solid rgba(251, 113, 133, 0.35)',
            color: '#fda4af',
            fontSize: '14px'
        }}>
            <p style={{ margin: '0 0 10px' }}>
                {message}
            </p>

            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    style={{
                        padding: '8px 14px',
                        border: 'none',
                        borderRadius: '7px',
                        background: '#c4b5fd',
                        color: '#241b35',
                        fontWeight: '600',
                        cursor: 'pointer'
                    }}
                >
                    Try again
                </button>
            )}
        </div>
    )
}

export default AiError