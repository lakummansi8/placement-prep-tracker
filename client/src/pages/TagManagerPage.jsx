
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import TagChip from '../components/TagChip'

const TagManagerPage = () => {
    const [tags, setTags] = useState([])
    const [name, setName] = useState('')
    const [colour, setColour] = useState('#B8A0E8')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [error, setError] = useState('')

    const fetchTags = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await API.get('/tags')
            const data = response.data

            setTags(Array.isArray(data) ? data : data.tags || [])
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load tags. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTags()
    }, [])

    const handleCreate = async (e) => {
        e.preventDefault()

        if (!name.trim()) {
            toast.error('Please enter a tag name.')
            return
        }

        if (name.trim().length > 40) {
            toast.error('Tag name cannot exceed 40 characters.')
            return
        }

        try {
            setSaving(true)

            const response = await API.post('/tags', {
                name: name.trim(),
                colour
            })

            const newTag = response.data.tag || response.data

            setTags((previous) => [
                ...previous,
                { ...newTag, questionCount: 0 }
            ])

            setName('')
            toast.success('Tag created successfully!')
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to create tag.'
            )
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (tag) => {
        const confirmed = await new Promise((resolve) => {
            toast(
                (t) => (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                    }}>
                        <span>
                            Delete "{tag.name}"? Its question links will be removed, but your questions will remain safe.
                        </span>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '8px'
                        }}>
                            <button
                                onClick={() => {
                                    toast.dismiss(t.id)
                                    resolve(false)
                                }}
                                style={{
                                    padding: '7px 12px',
                                    border: '1px solid #aaa',
                                    borderRadius: '6px',
                                    background: 'transparent',
                                    color: 'inherit',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                onClick={() => {
                                    toast.dismiss(t.id)
                                    resolve(true)
                                }}
                                style={{
                                    padding: '7px 12px',
                                    border: 'none',
                                    borderRadius: '6px',
                                    background: '#D05B79',
                                    color: 'white',
                                    cursor: 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ),
                { duration: Infinity }
            )
        })

        if (!confirmed) return

        try {
            setDeletingId(tag._id)

            await API.delete(`/tags/${tag._id}`)

            setTags((previous) =>
                previous.filter((item) => item._id !== tag._id)
            )

            toast.success('Tag deleted. Your questions are safe.')
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to delete tag.'
            )
        } finally {
            setDeletingId(null)
        }
    }

    const inputStyle = {
        width: '100%',
        padding: '12px 14px',
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(184,160,232,0.25)',
        borderRadius: '9px',
        color: '#F1ECF8',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div className="dashboard-welcome">
                    <div>
                        <p className="dashboard-eyebrow">
                            ORGANIZE YOUR CODING LIBRARY
                        </p>
                        <h1>Colour Tags</h1>
                        <p>
                            Create coloured labels to organize and find
                            your coding questions easily.
                        </p>
                    </div>
                </div>

                <section style={{
                    padding: '22px',
                    marginBottom: '24px',
                    background: 'rgba(48,40,63,0.75)',
                    border: '1px solid rgba(184,160,232,0.2)',
                    borderRadius: '15px'
                }}>
                    <h2 style={{
                        color: '#F1ECF8',
                        fontSize: '18px',
                        margin: '0 0 18px'
                    }}>
                        Create a New Tag
                    </h2>

                    <form onSubmit={handleCreate}>
                        <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'end',
                            gap: '14px'
                        }}>
                            <div style={{ flex: '1 1 220px' }}>
                                <label style={{
                                    display: 'block',
                                    color: '#D8CCE8',
                                    fontSize: '13px',
                                    marginBottom: '7px'
                                }}>
                                    Tag Name
                                </label>

                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Important"
                                    maxLength={40}
                                    style={inputStyle}
                                />
                            </div>

                            <div>
                                <label style={{
                                    display: 'block',
                                    color: '#D8CCE8',
                                    fontSize: '13px',
                                    marginBottom: '7px'
                                }}>
                                    Tag Colour
                                </label>

                                <input
                                    type="color"
                                    value={colour}
                                    onChange={(e) => setColour(e.target.value)}
                                    style={{
                                        width: '65px',
                                        height: '43px',
                                        padding: '3px',
                                        background: '#30283F',
                                        border: '1px solid rgba(184,160,232,0.3)',
                                        borderRadius: '8px',
                                        cursor: 'pointer'
                                    }}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                style={{
                                    padding: '12px 22px',
                                    background: '#B8A0E8',
                                    color: '#211B32',
                                    border: 'none',
                                    borderRadius: '9px',
                                    fontWeight: '700',
                                    cursor: saving ? 'not-allowed' : 'pointer'
                                }}
                            >
                                {saving ? 'Creating...' : 'Create Tag'}
                            </button>
                        </div>

                        <div style={{ marginTop: '15px' }}>
                            <TagChip tag={{
                                name: name.trim() || 'Preview',
                                colour
                            }} />
                        </div>
                    </form>
                </section>

                <section style={{
                    padding: '22px',
                    background: 'rgba(48,40,63,0.65)',
                    border: '1px solid rgba(184,160,232,0.18)',
                    borderRadius: '15px'
                }}>
                    <h2 style={{
                        color: '#F1ECF8',
                        fontSize: '18px',
                        margin: '0 0 18px'
                    }}>
                        Your Tags ({tags.length})
                    </h2>

                    {loading ? (
                        <p style={{ color: '#AFA4BE' }}>Loading tags...</p>
                    ) : error ? (
                        <div className="dashboard-error">
                            <span>{error}</span>
                            <button onClick={fetchTags}>Try Again</button>
                        </div>
                    ) : tags.length === 0 ? (
                        <div className="empty-state">
                            <p>No tags created yet</p>
                            <span>Create your first tag above.</span>
                        </div>
                    ) : (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px'
                        }}>
                            {tags.map((tag) => (
                                <div
                                    key={tag._id}
                                    style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '12px',
                                        padding: '14px',
                                        background: 'rgba(255,255,255,0.035)',
                                        border: '1px solid rgba(184,160,232,0.12)',
                                        borderRadius: '10px'
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        alignItems: 'center',
                                        gap: '12px'
                                    }}>
                                        <TagChip tag={tag} />

                                        <span style={{
                                            color: '#AFA4BE',
                                            fontSize: '12px'
                                        }}>
                                            {tag.questionCount || 0} questions
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        disabled={deletingId === tag._id}
                                        onClick={() => handleDelete(tag)}
                                        style={{
                                            padding: '8px 13px',
                                            background: 'rgba(213,165,203,0.1)',
                                            color: '#D5A5CB',
                                            border: '1px solid rgba(213,165,203,0.3)',
                                            borderRadius: '8px',
                                            cursor: deletingId === tag._id
                                                ? 'not-allowed'
                                                : 'pointer',
                                            fontWeight: '600',
                                            opacity: deletingId === tag._id ? 0.6 : 1
                                        }}
                                    >
                                        {deletingId === tag._id
                                            ? 'Deleting...'
                                            : 'Delete Tag'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    )
}

export default TagManagerPage
