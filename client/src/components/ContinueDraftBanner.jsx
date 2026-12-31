const ContinueDraftBanner = ({ onContinue, onDiscard }) => {
    return (
        <div style={{
            background: 'rgba(184,160,232,0.10)',
            border: '1px solid rgba(184,160,232,0.30)',
            borderRadius: '12px',
            padding: '18px 20px',
            marginBottom: '22px',
            color: '#F1ECF8'
        }}>
            <div style={{
                fontSize: '15px',
                fontWeight: '700',
                marginBottom: '7px'
            }}>
                You have an unfinished draft!
            </div>

            <p style={{
                color: '#B9ADC9',
                fontSize: '13px',
                margin: '0 0 15px'
            }}>
                Would you like to continue where you left off?
            </p>

            <div style={{
                display: 'flex',
                gap: '10px',
                flexWrap: 'wrap'
            }}>
                <button
                    type="button"
                    onClick={onContinue}
                    style={{
                        padding: '10px 16px',
                        background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                        color: '#211B32',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: 'pointer'
                    }}
                >
                    Continue Draft
                </button>

                <button
                    type="button"
                    onClick={onDiscard}
                    style={{
                        padding: '10px 16px',
                        background: 'rgba(255,255,255,0.06)',
                        color: '#D8CDE8',
                        border: '1px solid rgba(184,160,232,0.25)',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer'
                    }}
                >
                    Discard Draft
                </button>
            </div>
        </div>
    )
}

export default ContinueDraftBanner