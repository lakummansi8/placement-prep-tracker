const TagChip = ({ tag, onRemove }) => {
    if (!tag) return null

    return (
        <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '5px 10px',
            borderRadius: '20px',
            background: `${tag.colour}20`,
            border: `1px solid ${tag.colour}70`,
            color: tag.colour,
            fontSize: '12px',
            fontWeight: '600',
            whiteSpace: 'nowrap'
        }}>
            {tag.name}

            {onRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={`Remove ${tag.name}`}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: tag.colour,
                        cursor: 'pointer',
                        padding: 0,
                        fontSize: '15px',
                        lineHeight: 1
                    }}
                >
                    ×
                </button>
            )}
        </span>
    )
}

export default TagChip