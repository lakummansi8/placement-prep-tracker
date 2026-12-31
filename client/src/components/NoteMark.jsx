
import { StickyNote } from 'lucide-react'

const NoteMark = ({ hasNote, onClick }) => {
    return (
        <button
            type="button"
            onClick={onClick}
            title={
                hasNote
                    ? 'View or edit your private note'
                    : 'Add a private note'
            }
            aria-label={
                hasNote
                    ? 'View private note'
                    : 'Add private note'
            }
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '9px 13px',
                background: hasNote
                    ? 'rgba(184,160,232,0.18)'
                    : 'rgba(255,255,255,0.04)',
                border: hasNote
                    ? '1px solid rgba(184,160,232,0.55)'
                    : '1px solid rgba(184,160,232,0.2)',
                borderRadius: '9px',
                color: hasNote ? '#D8C8FF' : '#C5B9D0',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease'
            }}
        >
            <StickyNote size={16} />
            {hasNote ? 'View Note' : 'Add Note'}
        </button>
    )
}

export default NoteMark
