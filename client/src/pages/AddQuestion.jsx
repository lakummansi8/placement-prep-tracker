
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api/axios'
import Navbar from '../components/Navbar'
import ContinueDraftBanner from '../components/ContinueDraftBanner'
import DraftSavedLabel from '../components/DraftSavedLabel'

const emptyForm = {
    title: '',
    link: '',
    topic: '',
    difficulty: '',
    notes: '',
    problemDescription: ''
}

const AddQuestion = () => {
    const navigate = useNavigate()

    const [formData, setFormData] = useState(emptyForm)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [draftData, setDraftData] = useState(null)
    const [showDraftBanner, setShowDraftBanner] = useState(false)
    const [draftChecked, setDraftChecked] = useState(false)
    const [draftStatus, setDraftStatus] = useState('')

    useEffect(() => {
        const loadDraft = async () => {
            try {
                const response = await API.get('/drafts/add-question')

                if (response.data.draft) {
                    setDraftData(response.data.draft.data)
                    setShowDraftBanner(true)
                }
            } catch (err) {
                console.error('Failed to load draft:', err)
            } finally {
                setDraftChecked(true)
            }
        }

        loadDraft()
    }, [])

    useEffect(() => {
        if (!draftChecked || showDraftBanner || loading) {
            return
        }

        const hasData = Object.values(formData).some(
            value => String(value).trim() !== ''
        )

        if (!hasData) return

        setDraftStatus('saving')

        const timer = setTimeout(async () => {
            try {
                await API.put('/drafts/add-question', {
                    data: formData
                })

                setDraftStatus('saved')
            } catch (err) {
                console.error('Failed to save draft:', err)
                setDraftStatus('error')
            }
        }, 1000)

        return () => clearTimeout(timer)
    }, [formData, draftChecked, showDraftBanner, loading])

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleContinueDraft = () => {
        if (draftData) {
            setFormData({
                ...emptyForm,
                ...draftData
            })
        }

        setShowDraftBanner(false)
        setDraftStatus('')
    }

    const handleDiscardDraft = async () => {
        try {
            await API.delete('/drafts/add-question')

            setDraftData(null)
            setShowDraftBanner(false)
            setFormData(emptyForm)
            setDraftStatus('')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to discard draft. Please try again.'
            )
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (
            !formData.title.trim() ||
            !formData.link.trim() ||
            !formData.topic.trim() ||
            !formData.difficulty
        ) {
            setError('Please fill all required fields.')
            return
        }

        try {
            setLoading(true)

            await API.post('/questions', {
                title: formData.title.trim(),
                link: formData.link.trim(),
                topic: formData.topic.trim(),
                difficulty: formData.difficulty,
                notes: formData.notes.trim(),
                problemDescription: formData.problemDescription.trim()
            })

            try {
                await API.delete('/drafts/add-question')
            } catch (draftError) {
                console.error('Failed to delete submitted draft:', draftError)
            }

            navigate('/questions')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to save question. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const inputStyle = {
        width: '100%',
        padding: '13px 14px',
        boxSizing: 'border-box',
        background: '#30283F',
        color: '#F1ECF8',
        border: '1px solid rgba(184,160,232,0.25)',
        borderRadius: '10px',
        fontSize: '14px',
        outline: 'none'
    }

    const labelStyle = {
        display: 'block',
        color: '#D8CDE8',
        fontSize: '14px',
        fontWeight: '600',
        marginBottom: '9px'
    }

    return (
        <>
            <Navbar />

            <style>{`
                .add-question-page {
                    width: 100%;
                    max-width: 920px;
                    min-width: 0;
                    margin: 0 auto;
                    padding: 35px;
                    box-sizing: border-box;
                    color: #F1ECF8;
                    overflow-wrap: break-word;
                }

                .add-question-page *,
                .add-question-page *::before,
                .add-question-page *::after {
                    box-sizing: border-box;
                }

                .add-question-page h1 {
                    font-size: 28px;
                    line-height: 1.4;
                    margin: 0 0 8px;
                    color: #F5EEFF;
                }

                .add-question-page > p {
                    color: #B9ADC9;
                    margin: 0 0 28px;
                    line-height: 1.6;
                }

                .add-question-card {
                    width: 100%;
                    min-width: 0;
                    background: #251F33;
                    border: 1px solid rgba(184,160,232,0.18);
                    border-radius: 16px;
                    padding: 28px;
                }

                .add-question-form {
                    display: flex;
                    flex-direction: column;
                    gap: 22px;
                    min-width: 0;
                }

                .add-question-form input,
                .add-question-form select,
                .add-question-form textarea {
                    width: 100%;
                    max-width: 100%;
                    min-width: 0;
                }

                .add-question-actions {
                    display: flex;
                    gap: 12px;
                    flex-wrap: wrap;
                }

                @media (max-width: 900px) {
                    .add-question-page {
                        max-width: 100%;
                        padding: 90px 24px 35px;
                    }
                }

                @media (max-width: 560px) {
                    .add-question-page {
                        padding: 90px 16px 28px;
                    }

                    .add-question-page h1 {
                        font-size: 24px;
                    }

                    .add-question-page > p {
                        font-size: 13px;
                        margin-bottom: 22px;
                    }

                    .add-question-card {
                        padding: 18px 15px;
                        border-radius: 13px;
                    }

                    .add-question-form {
                        gap: 19px;
                    }

                    .add-question-form label {
                        font-size: 13px !important;
                    }

                    .add-question-form input,
                    .add-question-form select,
                    .add-question-form textarea {
                        font-size: 14px;
                    }

                    .add-question-actions {
                        flex-direction: column;
                        width: 100%;
                    }

                    .add-question-actions button {
                        width: 100%;
                        min-height: 46px;
                    }
                }

                @media (max-width: 360px) {
                    .add-question-page {
                        padding-left: 12px;
                        padding-right: 12px;
                    }

                    .add-question-card {
                        padding: 16px 12px;
                    }

                    .add-question-page h1 {
                        font-size: 22px;
                    }
                }
            `}</style>

            <div className="add-question-page">
                <h1>Add New Question</h1>

                <p>
                    Save a coding question to track your placement preparation.
                </p>

                {showDraftBanner && (
                    <ContinueDraftBanner
                        onContinue={handleContinueDraft}
                        onDiscard={handleDiscardDraft}
                    />
                )}

                <div className="add-question-card">
                    <form
                        onSubmit={handleSubmit}
                        className="add-question-form"
                    >
                        <div>
                            <label style={labelStyle}>Question Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Example: Two Sum"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Question Link *</label>
                            <input
                                type="url"
                                name="link"
                                value={formData.link}
                                onChange={handleChange}
                                placeholder="https://leetcode.com/problems/two-sum/"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Topic *</label>
                            <input
                                type="text"
                                name="topic"
                                value={formData.topic}
                                onChange={handleChange}
                                placeholder="Example: Arrays, Strings, Sorting"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Difficulty *</label>
                            <select
                                name="difficulty"
                                value={formData.difficulty}
                                onChange={handleChange}
                                style={{
                                    ...inputStyle,
                                    cursor: 'pointer'
                                }}
                                required
                            >
                                <option value="">Select difficulty</option>
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>

                        <div>
                            <label style={labelStyle}>Problem Description</label>
                            <textarea
                                name="problemDescription"
                                value={formData.problemDescription}
                                onChange={handleChange}
                                placeholder="Paste the complete coding problem statement here..."
                                rows="8"
                                maxLength={10000}
                                style={{
                                    ...inputStyle,
                                    resize: 'vertical',
                                    fontFamily: 'inherit',
                                    lineHeight: '1.6'
                                }}
                            />

                            <p style={{
                                color: '#A99BBE',
                                fontSize: '12px',
                                marginTop: '7px',
                                marginBottom: 0
                            }}>
                                Paste the problem statement so AI Hint can understand the actual question.
                            </p>
                        </div>

                        <div>
                            <label style={labelStyle}>Notes</label>
                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                placeholder="Write your approach, solution or important points..."
                                rows="5"
                                style={{
                                    ...inputStyle,
                                    resize: 'vertical',
                                    fontFamily: 'inherit',
                                    lineHeight: '1.6'
                                }}
                            />
                        </div>

                        <div style={{ minHeight: '16px' }}>
                            <DraftSavedLabel status={draftStatus} />
                        </div>

                        {error && (
                            <div style={{
                                padding: '12px 15px',
                                background: 'rgba(213,165,203,0.10)',
                                border: '1px solid rgba(213,165,203,0.3)',
                                borderRadius: '9px',
                                color: '#D5A5CB',
                                fontSize: '14px'
                            }}>
                                {error}
                            </div>
                        )}

                        <div className="add-question-actions">
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    flex: '1',
                                    minWidth: '150px',
                                    padding: '14px',
                                    background: loading
                                        ? '#77678F'
                                        : 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                    color: '#211B32',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '15px',
                                    fontWeight: '700',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Saving...' : 'Save Question'}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/questions')}
                                disabled={loading}
                                style={{
                                    padding: '14px 22px',
                                    background: 'rgba(255,255,255,0.06)',
                                    color: '#D8CDE8',
                                    border: '1px solid rgba(184,160,232,0.25)',
                                    borderRadius: '10px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: loading ? 'not-allowed' : 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}

export default AddQuestion
