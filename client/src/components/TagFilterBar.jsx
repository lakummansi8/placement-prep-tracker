import TagChip from './TagChip'

const TagFilterBar = ({
    tags = [],
    selectedTagId,
    onSelect,
    loading = false
}) => {
    return (
        <div style={{
            padding: '16px',
            marginBottom: '20px',
            background: 'rgba(48,40,63,0.65)',
            border: '1px solid rgba(184,160,232,0.18)',
            borderRadius: '13px'
        }}>
            <p style={{
                color: '#D8CCE8',
                fontSize: '13px',
                fontWeight: '600',
                margin: '0 0 12px'
            }}>
                FILTER BY TAG
            </p>

            {loading ? (
                <p style={{ color: '#AFA4BE', fontSize: '13px', margin: 0 }}>
                    Loading tags...
                </p>
            ) : tags.length === 0 ? (
                <p style={{ color: '#AFA4BE', fontSize: '13px', margin: 0 }}>
                    No tags created yet. Create tags to organize your questions.
                </p>
            ) : (
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '9px'
                }}>
                    <button
                        type="button"
                        onClick={() => onSelect('')}
                        style={{
                            padding: '7px 13px',
                            borderRadius: '20px',
                            border: selectedTagId === ''
                                ? '1px solid #B8A0E8'
                                : '1px solid rgba(184,160,232,0.25)',
                            background: selectedTagId === ''
                                ? 'rgba(184,160,232,0.2)'
                                : 'rgba(255,255,255,0.04)',
                            color: '#EDE5F7',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: '600'
                        }}
                    >
                        All Questions
                    </button>

                    {tags.map((tag) => (
                        <button
                            key={tag._id}
                            type="button"
                            onClick={() => onSelect(tag._id)}
                            style={{
                                padding: 0,
                                borderRadius: '20px',
                                background: 'transparent',
                                border: selectedTagId === tag._id
                                    ? `2px solid ${tag.colour}`
                                    : '2px solid transparent',
                                cursor: 'pointer'
                            }}
                        >
                            <TagChip tag={tag} />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export default TagFilterBar