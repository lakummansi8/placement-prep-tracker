
import { useEffect, useState } from 'react'
import {
    Plus,
    BookHeart,
    Pencil,
    Trash2,
    ChevronDown,
    ChevronUp,
    MessageCircle,
    RefreshCw,
    BookOpen
} from 'lucide-react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import StarForm from '../components/StarForm'

const StarStoriesPage = () => {
    const [stories, setStories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingStory, setEditingStory] = useState(null)
    const [saving, setSaving] = useState(false)
    const [expandedStory, setExpandedStory] = useState(null)
    const [refreshKey, setRefreshKey] = useState(0)

    // Custom delete confirmation state
    const [storyToDelete, setStoryToDelete] = useState(null)
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        const fetchStories = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await API.get('/star-stories')
                const data = response.data

                const storyList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.stories)
                        ? data.stories
                        : []

                setStories(storyList)
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load your stories. Please try again.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchStories()
    }, [refreshKey])

    // Close add/edit popup with Escape and prevent background scrolling.
    useEffect(() => {
        if (!showForm) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !saving) {
                setShowForm(false)
                setEditingStory(null)
            }
        }

        window.addEventListener('keydown', handleEscape)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleEscape)
        }
    }, [showForm, saving])

    // Close delete confirmation with Escape.
    useEffect(() => {
        if (!storyToDelete) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        const handleEscape = (event) => {
            if (event.key === 'Escape' && !deleting) {
                setStoryToDelete(null)
            }
        }

        window.addEventListener('keydown', handleEscape)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleEscape)
        }
    }, [storyToDelete, deleting])

    const openAddForm = () => {
        setEditingStory(null)
        setShowForm(true)
    }

    const handleEdit = (story) => {
        setEditingStory(story)
        setShowForm(true)
        setExpandedStory(null)
    }

    const handleCancel = () => {
        if (saving) return

        setShowForm(false)
        setEditingStory(null)
    }

    const handleSave = async (storyData) => {
        try {
            setSaving(true)

            if (editingStory) {
                const response = await API.put(
                    `/star-stories/${editingStory._id}`,
                    storyData
                )

                const updatedStory = response.data.story

                if (!updatedStory) {
                    throw new Error('Updated story was not returned by the server.')
                }

                setStories(previous =>
                    previous.map(story =>
                        story._id === editingStory._id
                            ? updatedStory
                            : story
                    )
                )

                toast.success('Your STAR story has been updated!')
            } else {
                const response = await API.post('/star-stories', storyData)
                const newStory = response.data.story

                if (!newStory) {
                    throw new Error('Saved story was not returned by the server.')
                }

                setStories(previous => [newStory, ...previous])

                toast.success('Your STAR story has been saved!')
            }

            setShowForm(false)
            setEditingStory(null)
        } finally {
            setSaving(false)
        }
    }

    // Open custom confirmation instead of browser window.confirm().
    const handleDelete = (story) => {
        setStoryToDelete(story)
    }

    // Delete only after the user confirms.
    const confirmDelete = async () => {
        if (!storyToDelete || deleting) return

        const storyId = storyToDelete._id

        try {
            setDeleting(true)

            await API.delete(`/star-stories/${storyId}`)

            setStories(previous =>
                previous.filter(item => item._id !== storyId)
            )

            if (expandedStory === storyId) {
                setExpandedStory(null)
            }

            setStoryToDelete(null)

            toast.success('STAR story deleted successfully!')
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to delete the story. Please try again.'
            )
        } finally {
            setDeleting(false)
        }
    }

    const toggleStory = (id) => {
        setExpandedStory(previous => previous === id ? null : id)
    }

    const formatDate = (date) => {
        if (!date) return ''

        const parsedDate = new Date(date)

        if (Number.isNaN(parsedDate.getTime())) return ''

        return parsedDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    }

    const starSections = [
        {
            key: 'situation',
            letter: 'S',
            title: 'Situation',
            color: '#B8A0E8'
        },
        {
            key: 'task',
            letter: 'T',
            title: 'Task',
            color: '#D5A5CB'
        },
        {
            key: 'action',
            letter: 'A',
            title: 'Action',
            color: '#A8D8CB'
        },
        {
            key: 'result',
            letter: 'R',
            title: 'Result',
            color: '#B8C9F0'
        }
    ]

    const linkedQuestions = [
        ...new Set(
            stories
                .filter(story => story._id !== editingStory?._id)
                .flatMap(story => story.questions || [])
        )
    ]

    const linkedQuestionCount = new Set(
        stories.flatMap(story => story.questions || [])
    ).size

    return (
        <div className="aurora-dashboard">
            {/* Navbar is already rendered by your App layout. */}

            <main className="dashboard-content star-stories-content">

                {/* Page heading */}
                <div className="dashboard-welcome star-stories-heading">
                    <div>
                        <p className="dashboard-eyebrow">
                            YOUR INTERVIEW PREPARATION
                        </p>

                        <h1>My Best Stories (STAR)</h1>

                        <p>
                            Save your real experiences and organize them
                            into stories you can use when answering HR questions.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openAddForm}
                        className="star-add-button"
                    >
                        <Plus size={18} />
                        Add Story
                    </button>
                </div>

                {/* Summary */}
                <div className="star-summary-grid">
                    <div className="star-summary-card">
                        <p>Total Stories</p>
                        <h2>{stories.length}</h2>
                    </div>

                    <div className="star-summary-card star-summary-green">
                        <p>Linked HR Questions</p>
                        <h2>{linkedQuestionCount}</h2>
                    </div>
                </div>

                {/* STAR explanation */}
                <div className="star-explanation">
                    <div className="star-explanation-heading">
                        <BookHeart size={19} />
                        <strong>Remember the STAR method</strong>
                    </div>

                    <p>
                        Situation explains the background. Task explains your
                        responsibility. Action explains what you did. Result
                        explains the outcome. Use real experiences rather than
                        memorizing made-up answers.
                    </p>
                </div>

                {/* Stories heading */}
                <div className="star-saved-heading">
                    <div>
                        <h2>Your Saved Stories</h2>
                        <p>
                            Your personal collection of interview experiences.
                        </p>
                    </div>

                    {!loading && !error && (
                        <button
                            type="button"
                            className="star-refresh-button"
                            onClick={() => setRefreshKey(key => key + 1)}
                        >
                            <RefreshCw size={14} />
                            Refresh
                        </button>
                    )}
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="aurora-panel empty-state">
                        <p>Loading your STAR stories...</p>
                    </div>
                ) : error ? (
                    <div className="dashboard-error">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={() => setRefreshKey(key => key + 1)}
                        >
                            Try Again
                        </button>
                    </div>
                ) : stories.length === 0 ? (
                    <div className="aurora-panel empty-state">
                        <div className="empty-icon">
                            <BookOpen size={25} />
                        </div>

                        <p>No stories saved yet</p>

                        <span>
                            Add a real experience from your college,
                            internship or project to start your collection.
                        </span>

                        <button
                            type="button"
                            onClick={openAddForm}
                            className="star-first-story-button"
                        >
                            <Plus size={15} />
                            Create Your First Story
                        </button>
                    </div>
                ) : (
                    <div className="star-story-list">
                        {stories.map(story => {
                            const expanded = expandedStory === story._id

                            return (
                                <div
                                    key={story._id}
                                    className="star-story-card"
                                >
                                    <div className="star-story-top">
                                        <div className="star-story-title-area">
                                            <div className="star-story-icon">
                                                <BookHeart size={20} />
                                            </div>

                                            <div style={{ minWidth: 0 }}>
                                                <h3>{story.title}</h3>

                                                <p>
                                                    Saved {formatDate(story.createdAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="star-story-actions">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(story)}
                                                aria-label="Edit story"
                                                title="Edit story"
                                                className="star-edit-button"
                                            >
                                                <Pencil size={15} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(story)}
                                                aria-label="Delete story"
                                                title="Delete story"
                                                className="star-delete-button"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* STAR labels */}
                                    <div className="star-section-labels">
                                        {starSections.map(section => (
                                            <div
                                                key={section.key}
                                                className="star-section-label"
                                                style={{
                                                    '--star-color': section.color
                                                }}
                                            >
                                                <span>{section.letter}</span>
                                                <small>{section.title}</small>
                                            </div>
                                        ))}
                                    </div>

                                    {story.questions?.length > 0 && (
                                        <div className="star-linked-count">
                                            <MessageCircle size={14} />
                                            {story.questions.length} linked HR question(s)
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => toggleStory(story._id)}
                                        aria-expanded={expanded}
                                        className="star-read-button"
                                    >
                                        {expanded ? 'Hide Story' : 'Read Full Story'}

                                        {expanded
                                            ? <ChevronUp size={15} />
                                            : <ChevronDown size={15} />
                                        }
                                    </button>

                                    {expanded && (
                                        <div className="star-expanded-content">
                                            {starSections.map(section => (
                                                <div key={section.key}>
                                                    <h4 style={{
                                                        color: section.color
                                                    }}>
                                                        {section.letter} — {section.title}
                                                    </h4>

                                                    <p>
                                                        {story[section.key]}
                                                    </p>
                                                </div>
                                            ))}

                                            {story.questions?.length > 0 && (
                                                <div className="star-expanded-questions">
                                                    <h4>Linked HR Questions</h4>

                                                    <ul>
                                                        {story.questions.map((question, index) => (
                                                            <li key={`${question}-${index}`}>
                                                                {question}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </main>

            {/* Add/Edit popup */}
            {showForm && (
                <div
                    className="star-modal-overlay"
                    onMouseDown={event => {
                        if (
                            event.target === event.currentTarget &&
                            !saving
                        ) {
                            handleCancel()
                        }
                    }}
                >
                    <div
                        className="star-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label={
                            editingStory
                                ? 'Edit STAR story'
                                : 'Create STAR story'
                        }
                    >
                        <StarForm
                            initialData={editingStory}
                            onSave={handleSave}
                            onCancel={handleCancel}
                            saving={saving}
                            linkedQuestions={linkedQuestions}
                        />
                    </div>
                </div>
            )}

            {/* Custom Delete Confirmation Popup */}
            {storyToDelete && (
                <div
                    className="star-delete-overlay"
                    onMouseDown={event => {
                        if (
                            event.target === event.currentTarget &&
                            !deleting
                        ) {
                            setStoryToDelete(null)
                        }
                    }}
                >
                    <div
                        className="star-delete-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="star-delete-title"
                        aria-describedby="star-delete-description"
                    >
                        <div className="star-delete-icon">
                            <Trash2 size={23} />
                        </div>

                        <h2 id="star-delete-title">
                            Delete this story?
                        </h2>

                        <p id="star-delete-description">
                            Are you sure you want to delete{' '}
                            <strong>{storyToDelete.title}</strong>?
                            This action cannot be undone.
                        </p>

                        <div className="star-delete-actions">
                            <button
                                type="button"
                                className="star-delete-cancel"
                                onClick={() => setStoryToDelete(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="star-delete-confirm"
                                onClick={confirmDelete}
                                disabled={deleting}
                            >
                                <Trash2 size={15} />
                                {deleting ? 'Deleting...' : 'Delete Story'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .star-stories-content {
                    min-width: 0;
                }

                .star-stories-heading {
                    gap: 20px;
                }

                .star-add-button,
                .star-first-story-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 12px 18px;
                    background: linear-gradient(135deg, #CBB8F4, #B8A0E8);
                    color: #211B32;
                    border: none;
                    border-radius: 10px;
                    font-weight: 750;
                    cursor: pointer;
                    flex-shrink: 0;
                }

                .star-summary-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 14px;
                    margin-bottom: 24px;
                }

                .star-summary-card {
                    padding: 19px;
                    background: linear-gradient(135deg, rgba(184,160,232,0.16), rgba(213,165,203,0.07));
                    border: 1px solid rgba(184,160,232,0.24);
                    border-radius: 14px;
                }

                .star-summary-card p {
                    color: #C5B9D0;
                    font-size: 13px;
                    margin: 0 0 8px;
                }

                .star-summary-card h2 {
                    color: #B8A0E8;
                    font-size: 29px;
                    margin: 0;
                }

                .star-summary-green {
                    background: linear-gradient(135deg, rgba(168,216,203,0.12), rgba(184,201,240,0.06));
                    border-color: rgba(168,216,203,0.22);
                }

                .star-summary-green h2 {
                    color: #A8D8CB;
                }

                .star-explanation {
                    padding: 17px 19px;
                    margin-bottom: 25px;
                    border-radius: 13px;
                    background: rgba(184,160,232,0.07);
                    border: 1px solid rgba(184,160,232,0.2);
                }

                .star-explanation-heading {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    color: #E9E1F3;
                    font-size: 14px;
                    margin-bottom: 8px;
                }

                .star-explanation-heading svg {
                    color: #CBB8F4;
                }

                .star-explanation p {
                    color: #BFB3D0;
                    font-size: 12px;
                    line-height: 1.7;
                    margin: 0;
                }

                .star-saved-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-bottom: 16px;
                }

                .star-saved-heading h2 {
                    color: #F1ECF8;
                    font-size: 19px;
                    margin: 0;
                }

                .star-saved-heading p {
                    color: #AFA4BE;
                    font-size: 12px;
                    margin: 5px 0 0;
                }

                .star-refresh-button {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    padding: 8px 12px;
                    background: rgba(255,255,255,0.06);
                    border: 1px solid rgba(184,160,232,0.2);
                    border-radius: 8px;
                    color: #D8CCE8;
                    cursor: pointer;
                    font-size: 12px;
                }

                .star-first-story-button {
                    margin-top: 15px;
                    padding: 10px 16px;
                }

                .star-story-list {
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
                }

                .star-story-card {
                    padding: 19px;
                    background: rgba(48,40,63,0.78);
                    border: 1px solid rgba(184,160,232,0.22);
                    border-radius: 14px;
                }

                .star-story-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 12px;
                }

                .star-story-title-area {
                    display: flex;
                    align-items: flex-start;
                    gap: 12px;
                    flex: 1;
                    min-width: 0;
                }

                .star-story-icon {
                    width: 42px;
                    height: 42px;
                    min-width: 42px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 11px;
                    background: rgba(184,160,232,0.14);
                    color: #CBB8F4;
                }

                .star-story-title-area h3 {
                    color: #F1ECF8;
                    font-size: 16px;
                    margin: 1px 0 5px;
                    overflow-wrap: anywhere;
                }

                .star-story-title-area p {
                    color: #AFA4BE;
                    font-size: 11px;
                    margin: 0;
                }

                .star-story-actions {
                    display: flex;
                    gap: 7px;
                }

                .star-edit-button,
                .star-delete-button {
                    width: 35px;
                    height: 35px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px;
                    cursor: pointer;
                }

                .star-edit-button {
                    background: rgba(184,160,232,0.12);
                    border: 1px solid rgba(184,160,232,0.2);
                    color: #CBB8F4;
                }

                .star-delete-button {
                    background: rgba(242,139,157,0.09);
                    border: 1px solid rgba(242,139,157,0.2);
                    color: #F28B9D;
                }

                .star-section-labels {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 7px;
                    margin: 17px 0 14px;
                }

                .star-section-label {
                    padding: 9px 5px;
                    text-align: center;
                    background: color-mix(in srgb, var(--star-color) 7%, transparent);
                    border: 1px solid color-mix(in srgb, var(--star-color) 23%, transparent);
                    border-radius: 8px;
                }

                .star-section-label span {
                    display: block;
                    color: var(--star-color);
                    font-size: 17px;
                    font-weight: 800;
                }

                .star-section-label small {
                    display: block;
                    color: #C5B9D0;
                    font-size: 10px;
                    margin-top: 3px;
                }

                .star-linked-count {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                    flex-wrap: wrap;
                    margin-bottom: 12px;
                    color: #A8D8CB;
                    font-size: 12px;
                }

                .star-read-button {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 7px;
                    padding: 10px;
                    background: rgba(184,160,232,0.08);
                    border: 1px solid rgba(184,160,232,0.16);
                    border-radius: 8px;
                    color: #D8CCE8;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 650;
                }

                .star-expanded-content {
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    margin-top: 17px;
                }

                .star-expanded-content h4 {
                    font-size: 13px;
                    margin: 0 0 7px;
                }

                .star-expanded-content p {
                    color: #E1D9EA;
                    font-size: 13px;
                    line-height: 1.8;
                    white-space: pre-wrap;
                    overflow-wrap: anywhere;
                    margin: 0;
                }

                .star-expanded-questions {
                    padding: 14px;
                    background: rgba(168,216,203,0.06);
                    border: 1px solid rgba(168,216,203,0.18);
                    border-radius: 10px;
                }

                .star-expanded-questions h4 {
                    color: #A8D8CB;
                }

                .star-expanded-questions ul {
                    padding-left: 19px;
                    margin: 0;
                    color: #D9EDE5;
                    font-size: 12px;
                    line-height: 1.8;
                }

                /* Add/Edit popup overlay */
                .star-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 24px;
                    background: rgba(10,7,18,0.78);
                    backdrop-filter: blur(9px);
                    -webkit-backdrop-filter: blur(9px);
                    animation: starOverlayIn 0.18s ease-out;
                }

                .star-modal {
                    width: min(900px, 100%);
                    max-height: 88vh;
                    min-width: 0;
                    overflow: hidden;
                    border-radius: 20px;
                    border: 1px solid rgba(184,160,232,0.32);
                    background: #30283F;
                    box-shadow:
                        0 30px 90px rgba(0,0,0,0.55),
                        0 0 35px rgba(184,160,232,0.09);
                    animation: starModalIn 0.22s ease-out;
                }

                /* Custom Delete Confirmation */
                .star-delete-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 2100;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    background: rgba(10,7,18,0.78);
                    backdrop-filter: blur(9px);
                    -webkit-backdrop-filter: blur(9px);
                    animation: starOverlayIn 0.18s ease-out;
                }

                .star-delete-dialog {
                    width: min(420px, 100%);
                    padding: 26px;
                    border-radius: 18px;
                    background: linear-gradient(145deg, #30283F, #292237);
                    border: 1px solid rgba(242,139,157,0.28);
                    box-shadow:
                        0 25px 70px rgba(0,0,0,0.5),
                        0 0 30px rgba(242,139,157,0.06);
                    color: #F1ECF8;
                    animation: starModalIn 0.2s ease-out;
                }

                .star-delete-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 17px;
                    border-radius: 14px;
                    background: rgba(242,139,157,0.12);
                    border: 1px solid rgba(242,139,157,0.2);
                    color: #F28B9D;
                }

                .star-delete-dialog h2 {
                    color: #F1ECF8;
                    font-size: 20px;
                    margin: 0 0 10px;
                }

                .star-delete-dialog p {
                    color: #BFB3D0;
                    font-size: 13px;
                    line-height: 1.7;
                    margin: 0;
                    overflow-wrap: anywhere;
                }

                .star-delete-dialog p strong {
                    color: #E9E1F3;
                }

                .star-delete-actions {
                    display: flex;
                    justify-content: flex-end;
                    align-items: center;
                    gap: 10px;
                    flex-wrap: wrap;
                    margin-top: 25px;
                }

                .star-delete-actions button {
                    min-height: 40px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    padding: 10px 15px;
                    border-radius: 9px;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s ease;
                }

                .star-delete-cancel {
                    background: rgba(255,255,255,0.06);
                    border: 1px solid rgba(184,160,232,0.22);
                    color: #D8CCE8;
                }

                .star-delete-cancel:hover:not(:disabled) {
                    background: rgba(255,255,255,0.11);
                }

                .star-delete-confirm {
                    background: linear-gradient(135deg, #F28B9D, #E87991);
                    border: 1px solid transparent;
                    color: #291A2A;
                }

                .star-delete-confirm:hover:not(:disabled) {
                    filter: brightness(1.08);
                    transform: translateY(-1px);
                }

                .star-delete-actions button:disabled {
                    opacity: 0.55;
                    cursor: not-allowed;
                }

                @keyframes starOverlayIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes starModalIn {
                    from {
                        opacity: 0;
                        transform: translateY(12px) scale(0.985);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }

                @media (max-width: 700px) {
                    .star-stories-heading {
                        align-items: flex-start;
                        flex-direction: column;
                    }

                    .star-add-button {
                        width: 100%;
                    }

                    .star-modal-overlay {
                        padding: 10px;
                    }

                    .star-modal {
                        max-height: 94vh;
                        border-radius: 15px;
                    }

                    .star-summary-grid {
                        grid-template-columns: 1fr 1fr;
                    }

                    .star-story-card {
                        padding: 14px;
                    }
                }

                @media (max-width: 560px) {
                    .star-summary-grid {
                        grid-template-columns: 1fr;
                    }

                    .star-section-label small {
                        font-size: 9px;
                    }

                    .star-delete-dialog {
                        padding: 21px;
                    }

                    .star-delete-actions {
                        flex-direction: column-reverse;
                    }

                    .star-delete-actions button {
                        width: 100%;
                    }
                }
            `}</style>
        </div>
    )
}

export default StarStoriesPage
