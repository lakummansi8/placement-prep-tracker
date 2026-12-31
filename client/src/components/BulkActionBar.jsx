
const BulkActionBar = ({
    selectedCount,
    onDelete,
    onClear,
    loading = false,
    error = ''
}) => {
    if (selectedCount === 0) {
        return null
    }

    return (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                padding: '16px 18px',
                marginBottom: '16px',
                background: 'linear-gradient(135deg, rgba(184,160,232,0.16), rgba(213,165,203,0.10))',
                border: '1px solid rgba(184,160,232,0.35)',
                borderRadius: '12px'
            }}
        >
            <div>
                <p
                    style={{
                        color: '#F1ECF8',
                        fontSize: '14px',
                        fontWeight: '700',
                        margin: '0 0 4px'
                    }}
                >
                    {selectedCount} question{selectedCount !== 1 ? 's' : ''} selected
                </p>

                <p
                    style={{
                        color: '#C5B9D0',
                        fontSize: '12px',
                        margin: 0
                    }}
                >
                    Choose an action for your selected questions.
                </p>

                {error && (
                    <p
                        role="alert"
                        style={{
                            color: '#FF9B9B',
                            fontSize: '12px',
                            margin: '8px 0 0'
                        }}
                    >
                        {error}
                    </p>
                )}
            </div>

            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}
            >
                <button
                    type="button"
                    onClick={onClear}
                    disabled={loading}
                    style={{
                        padding: '10px 15px',
                        background: 'rgba(255,255,255,0.08)',
                        color: '#F1ECF8',
                        border: '1px solid rgba(184,160,232,0.25)',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                >
                    Clear Selection
                </button>

                <button
                    type="button"
                    onClick={onDelete}
                    disabled={loading}
                    style={{
                        padding: '10px 16px',
                        background: loading ? '#8B718F' : '#D5A5CB',
                        color: '#211B32',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '700',
                        cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                >
                    {loading ? 'Deleting...' : 'Delete Selected'}
                </button>
            </div>
        </div>
    )
}

export default BulkActionBar
