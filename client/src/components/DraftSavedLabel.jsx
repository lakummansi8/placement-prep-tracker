const DraftSavedLabel = ({ status }) => {
    if (!status) return null

    const statusConfig = {
        saving: {
            text: 'Saving draft...',
            color: '#B8C9F0'
        },
        saved: {
            text: 'Draft saved',
            color: '#A8D8CB'
        },
        error: {
            text: 'Unable to save draft',
            color: '#D5A5CB'
        }
    }

    const current = statusConfig[status]

    if (!current) return null

    return (
        <span style={{
            color: current.color,
            fontSize: '12px',
            fontWeight: '600'
        }}>
            {current.text}
        </span>
    )
}

export default DraftSavedLabel