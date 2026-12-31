
import { useEffect, useState } from 'react'
import { X, StickyNote, Trash2, Save } from 'lucide-react'
import toast from 'react-hot-toast'

import API from '../api/axios'

const StickyNotePanel = ({ question, onClose, onSaved }) => {
    const [text, setText] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [hasNote, setHasNote] = useState(false)

    useEffect(() => {
        let active = true

        const fetchNote = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await API.get(
                    `/questions/${question._id}/sticky`
                )

                if (!active) return

                const savedText = response.data.note?.text || ''

                setText(savedText)
                setHasNote(Boolean(savedText.trim()))
            } catch (err) {
                if (!active) return

                setError(
                    err.response?.data?.message ||
                    'Unable to load your sticky note.'
                )
            } finally {
                if (active) setLoading(false)
            }
        }

        fetchNote()

        return () => {
            active = false
        }
    }, [question._id])

    const handleSave = async () => {
        if (text.length > 2000) {
            setError('Your note cannot exceed 2000 characters.')
            return
        }

        try {
            setSaving(true)
            setError('')

            const response = await API.put(
                `/questions/${question._id}/sticky`,
                { text }
            )

            const savedText = response.data.note?.text || ''
            const noteExists = Boolean(savedText.trim())

            setText(savedText)
            setHasNote(noteExists)

            onSaved(noteExists)

            toast.success(
                response.data.message || 'Sticky note saved successfully!'
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save your sticky note.'
            )
        } finally {
            setSaving(false)
        }
    }

    const handleClear = async () => {
        if (!hasNote) return

        try {
            setSaving(true)
            setError('')

            const response = await API.put(
                `/questions/${question._id}/sticky`,
                { text: '' }
            )

            setText('')
            setHasNote(false)
            onSaved(false)

            toast.success(
                response.data.message || 'Sticky note cleared successfully!'
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to clear your sticky note.'
            )
        } finally {
            setSaving(false)
        }
    }

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 10000,
                background: 'rgba(8,6,15,0.78)',
                backdropFilter: 'blur(4px)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '18px',
                boxSizing: 'border-box'
            }}
        >
            <div
                onClick={(event) => event.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '480px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    padding: '24px',
                    boxSizing: 'border-box',
                    background: '#30283F',
                    border: '1px solid rgba(184,160,232,0.4)',
                    borderRadius: '17px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
                }}
            >
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '8px'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <StickyNote size={22} color="#B8A0E8" />

                        <h2 style={{
                            color: '#F1ECF8',
                            fontSize: '19px',
                            margin: 0
                        }}>
                            My Sticky Note
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sticky note"
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#D8CCE8',
                            cursor: 'pointer',
                            padding: '5px'
                        }}
                    >
                        <X size={21} />
                    </button>
                </div>

                <p style={{
                    color: '#C5B9D0',
                    fontSize: '13px',
                    lineHeight: '1.5',
                    margin: '0 0 18px'
                }}>
                    Private note for: <strong style={{ color: '#E5D9F5' }}>
                        {question.title}
                    </strong>
                </p>

                {loading ? (
                    <div style={{
                        padding: '30px 10px',
                        textAlign: 'center',
                        color: '#D8CCE8'
                    }}>
                        Loading your note...
                    </div>
                ) : (
                    <>
                        {error && (
                            <p style={{
                                color: '#F28B9D',
                                fontSize: '13px',
                                margin: '0 0 12px'
                            }}>
                                {error}
                            </p>
                        )}

                        {!hasNote && !text.trim() && (
                            <p style={{
                                color: '#B8A0E8',
                                fontSize: '12px',
                                margin: '0 0 9px'
                            }}>
                                No note saved yet. Write something to remember.
                            </p>
                        )}

                        <textarea
                            value={text}
                            onChange={(event) => {
                                setText(event.target.value)
                                setError('')
                            }}
                            placeholder="Write your private note here..."
                            maxLength={2000}
                            rows={7}
                            disabled={saving}
                            style={{
                                width: '100%',
                                boxSizing: 'border-box',
                                resize: 'vertical',
                                padding: '14px',
                                background: 'rgba(255,255,255,0.06)',
                                border: '1px solid rgba(184,160,232,0.3)',
                                borderRadius: '10px',
                                color: '#F1ECF8',
                                fontSize: '14px',
                                lineHeight: '1.6',
                                outline: 'none',
                                fontFamily: 'inherit'
                            }}
                        />

                        <p style={{
                            color: '#AFA4BE',
                            fontSize: '11px',
                            textAlign: 'right',
                            margin: '6px 0 16px'
                        }}>
                            {text.length}/2000 characters
                        </p>

                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '10px'
                        }}>
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving || loading}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '7px',
                                    padding: '10px 17px',
                                    background: '#B8A0E8',
                                    color: '#211B32',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: '700',
                                    cursor: saving ? 'not-allowed' : 'pointer',
                                    opacity: saving ? 0.6 : 1
                                }}
                            >
                                <Save size={16} />
                                {saving ? 'Saving...' : 'Save Note'}
                            </button>

                            {hasNote && (
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    disabled={saving}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '7px',
                                        padding: '10px 14px',
                                        background: 'rgba(242,139,157,0.1)',
                                        color: '#F28B9D',
                                        border: '1px solid rgba(242,139,157,0.3)',
                                        borderRadius: '8px',
                                        cursor: saving ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    <Trash2 size={15} />
                                    Clear
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                style={{
                                    padding: '10px 15px',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: '#E5D9F5',
                                    border: '1px solid rgba(184,160,232,0.2)',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default StickyNotePanel
