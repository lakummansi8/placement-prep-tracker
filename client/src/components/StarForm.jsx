import { useEffect, useState } from 'react'
import { Save, X, BookOpen } from 'lucide-react'
import API from '../api/axios'
import HrQuestionList from './HrQuestionList'
import ContinueDraftBanner from './ContinueDraftBanner'
import DraftSavedLabel from './DraftSavedLabel'

const emptyForm = {
    title: '',
    situation: '',
    task: '',
    action: '',
    result: '',
    questions: []
}

const StarForm = ({
    initialData = null,
    onSave,
    onCancel,
    saving = false,
    linkedQuestions = []
}) => {
    const [formData, setFormData] = useState(emptyForm)
    const [formError, setFormError] = useState('')

    // Auto-save draft states
    const [savedDraft, setSavedDraft] = useState(null)
    const [showDraftBanner, setShowDraftBanner] = useState(false)
    const [draftChecked, setDraftChecked] = useState(false)
    const [draftStatus, setDraftStatus] = useState('')

    const isEditing = Boolean(initialData)

    // Load existing STAR story draft
    useEffect(() => {
        let cancelled = false

        const loadDraft = async () => {
            if (isEditing) {
                setDraftChecked(true)
                return
            }

            try {
                const response = await API.get('/drafts/star-story')

                if (cancelled) return

                if (response.data?.draft?.data) {
                    setSavedDraft(response.data.draft.data)
                    setShowDraftBanner(true)
                }
            } catch (error) {
                console.error('Unable to load STAR story draft:', error)
            } finally {
                if (!cancelled) {
                    setDraftChecked(true)
                }
            }
        }

        loadDraft()

        return () => {
            cancelled = true
        }
    }, [isEditing])

    // Load existing story when editing
    useEffect(() => {
        setFormData(initialData ? {
            title: initialData.title || '',
            situation: initialData.situation || '',
            task: initialData.task || '',
            action: initialData.action || '',
            result: initialData.result || '',
            questions: Array.isArray(initialData.questions)
                ? [...initialData.questions]
                : []
        } : { ...emptyForm })

        setFormError('')
    }, [initialData])

    // Check whether the form contains meaningful data
    const hasFormContent = () => {
        return (
            formData.title.trim() ||
            formData.situation.trim() ||
            formData.task.trim() ||
            formData.action.trim() ||
            formData.result.trim() ||
            formData.questions.length > 0
        )
    }

    // Automatically save draft after 1 second
    useEffect(() => {
        if (
            isEditing ||
            !draftChecked ||
            showDraftBanner ||
            !hasFormContent()
        ) {
            return
        }

        setDraftStatus('saving')

        const timer = setTimeout(async () => {
            try {
                await API.put('/drafts/star-story', {
                    data: formData
                })

                setDraftStatus('saved')
            } catch (error) {
                console.error('Unable to save STAR story draft:', error)
                setDraftStatus('error')
            }
        }, 1000)

        return () => clearTimeout(timer)
    }, [formData, draftChecked, showDraftBanner, isEditing])

    // Continue previously saved draft
    const handleContinueDraft = () => {
        if (!savedDraft) return

        setFormData({
            title: savedDraft.title || '',
            situation: savedDraft.situation || '',
            task: savedDraft.task || '',
            action: savedDraft.action || '',
            result: savedDraft.result || '',
            questions: Array.isArray(savedDraft.questions)
                ? [...savedDraft.questions]
                : []
        })

        setShowDraftBanner(false)
        setSavedDraft(null)
        setDraftStatus('saved')
    }

    // Discard previously saved draft
    const handleDiscardDraft = async () => {
        try {
            await API.delete('/drafts/star-story')

            setSavedDraft(null)
            setShowDraftBanner(false)
            setDraftStatus('')
        } catch (error) {
            console.error('Unable to discard STAR story draft:', error)
            setFormError('Unable to discard the saved draft. Please try again.')
        }
    }

    const handleChange = (event) => {
        const { name, value } = event.target

        setFormData(previous => ({
            ...previous,
            [name]: value
        }))

        setFormError('')
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setFormError('')

        const requiredFields = [
            'title',
            'situation',
            'task',
            'action',
            'result'
        ]

        for (const field of requiredFields) {
            if (!formData[field].trim()) {
                setFormError('Please complete all STAR fields before saving.')
                return
            }
        }

        if (formData.title.trim().length > 150) {
            setFormError('Title cannot exceed 150 characters.')
            return
        }

        for (const field of ['situation', 'task', 'action', 'result']) {
            if (formData[field].trim().length > 5000) {
                setFormError('Each STAR section cannot exceed 5000 characters.')
                return
            }
        }

        try {
            await onSave({
                title: formData.title.trim(),
                situation: formData.situation.trim(),
                task: formData.task.trim(),
                action: formData.action.trim(),
                result: formData.result.trim(),
                questions: [...new Set(formData.questions)]
            })

            // Delete draft only after successful story save
            if (!isEditing) {
                try {
                    await API.delete('/drafts/star-story')
                } catch (draftError) {
                    console.error(
                        'Story saved, but draft could not be deleted:',
                        draftError
                    )
                }
            }
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                error.message ||
                'Unable to save your story. Please try again.'
            )
        }
    }

    const inputStyle = {
        width: '100%',
        boxSizing: 'border-box',
        padding: '13px 15px',
        background: 'rgba(255,255,255,0.045)',
        border: '1px solid rgba(184,160,232,0.22)',
        borderRadius: '11px',
        color: '#F1ECF8',
        fontSize: '14px',
        outline: 'none',
        lineHeight: 1.65,
        fontFamily: 'inherit',
        transition: 'border-color 0.2s, background 0.2s'
    }

    const labelStyle = {
        display: 'block',
        color: '#E8DFF2',
        fontSize: '13px',
        fontWeight: '700',
        marginBottom: '7px'
    }

    const starFields = [
        {
            name: 'situation',
            letter: 'S',
            label: 'Situation',
            description: 'What was happening? Give the background of the experience.',
            placeholder: 'Describe the situation or problem you faced...'
        },
        {
            name: 'task',
            letter: 'T',
            label: 'Task',
            description: 'What was your responsibility or goal?',
            placeholder: 'Explain what you were expected to do...'
        },
        {
            name: 'action',
            letter: 'A',
            label: 'Action',
            description: 'What specific steps did you personally take?',
            placeholder: 'Describe the actions you took to handle the situation...'
        },
        {
            name: 'result',
            letter: 'R',
            label: 'Result',
            description: 'What happened? What did you achieve or learn?',
            placeholder: 'Explain the outcome of your actions...'
        }
    ]

    const sectionColors = {
        S: '#B8A0E8',
        T: '#D5A5CB',
        A: '#A8D8CB',
        R: '#B8C9F0'
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="star-form-scroll"
            style={{
                width: '100%',
                maxHeight: '88vh',
                overflowY: 'auto',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                padding: '0',
                background: 'linear-gradient(145deg, #30283F, #292237)',
                borderRadius: '20px',
                color: '#F1ECF8'
            }}
        >
            <style>{`
                .star-form-scroll::-webkit-scrollbar {
                    display: none;
                    width: 0;
                    height: 0;
                }

                .star-form-input:focus {
                    border-color: rgba(184,160,232,0.75) !important;
                    background: rgba(184,160,232,0.07) !important;
                }

                .star-form-textarea {
                    resize: vertical;
                    min-height: 112px;
                }

                .star-form-textarea:focus {
                    border-color: rgba(184,160,232,0.75) !important;
                    background: rgba(184,160,232,0.07) !important;
                }

                @media (max-width: 600px) {
                    .star-form-header {
                        padding: 18px 17px !important;
                    }

                    .star-form-body {
                        padding: 18px 17px !important;
                    }

                    .star-form-footer {
                        padding: 14px 17px !important;
                    }
                }
            `}</style>

            {/* Sticky popup heading */}
            <div
                className="star-form-header"
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    padding: '22px 28px',
                    background: 'rgba(48,40,63,0.97)',
                    backdropFilter: 'blur(14px)',
                    borderBottom: '1px solid rgba(184,160,232,0.16)',
                    borderRadius: '20px 20px 0 0'
                }}
            >
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '13px',
                    minWidth: 0
                }}>
                    <div style={{
                        width: '46px',
                        height: '46px',
                        minWidth: '46px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '13px',
                        background: 'rgba(184,160,232,0.15)',
                        border: '1px solid rgba(184,160,232,0.2)',
                        color: '#D0BDF5'
                    }}>
                        <BookOpen size={22} />
                    </div>

                    <div>
                        <h2 style={{
                            color: '#F7F2FC',
                            fontSize: '20px',
                            fontWeight: '750',
                            margin: 0,
                            letterSpacing: '-0.3px'
                        }}>
                            {initialData ? 'Edit Your Story' : 'Create a New Story'}
                        </h2>

                        <p style={{
                            color: '#B7ABC7',
                            fontSize: '12px',
                            margin: '5px 0 0'
                        }}>
                            Turn your real experiences into strong interview stories.
                        </p>

                        {!isEditing && (
                            <div style={{ marginTop: '7px' }}>
                                <DraftSavedLabel status={draftStatus} />
                            </div>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                    aria-label="Close popup"
                    title="Close"
                    style={{
                        width: '38px',
                        height: '38px',
                        minWidth: '38px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '10px',
                        border: '1px solid rgba(220,205,240,0.18)',
                        background: 'rgba(255,255,255,0.055)',
                        color: '#D8CCE8',
                        cursor: saving ? 'not-allowed' : 'pointer'
                    }}
                >
                    <X size={19} />
                </button>
            </div>

            <div
                className="star-form-body"
                style={{
                    padding: '24px 28px 26px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '23px'
                }}
            >
                {/* Continue or discard saved draft */}
                {!isEditing && showDraftBanner && (
                    <ContinueDraftBanner
                        onContinue={handleContinueDraft}
                        onDiscard={handleDiscardDraft}
                    />
                )}

                {/* Story title */}
                <div>
                    <label style={labelStyle}>Story Title *</label>

                    <input
                        className="star-form-input"
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Example: Solving a difficult project problem"
                        maxLength={150}
                        required
                        style={inputStyle}
                    />

                    <p style={{
                        color: '#9F93AF',
                        fontSize: '11px',
                        textAlign: 'right',
                        margin: '6px 2px 0'
                    }}>
                        {formData.title.length}/150
                    </p>
                </div>

                {/* Helpful STAR explanation */}
                <div style={{
                    display: 'flex',
                    gap: '13px',
                    padding: '16px',
                    background: 'rgba(184,160,232,0.075)',
                    border: '1px solid rgba(184,160,232,0.17)',
                    borderRadius: '13px'
                }}>
                    <div style={{
                        width: '34px',
                        height: '34px',
                        minWidth: '34px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '10px',
                        background: 'rgba(184,160,232,0.13)',
                        color: '#CBB8F4',
                        fontWeight: '800',
                        fontSize: '13px'
                    }}>
                        STAR
                    </div>

                    <div>
                        <p style={{
                            color: '#E8DFF2',
                            fontSize: '13px',
                            fontWeight: '750',
                            margin: '0 0 5px'
                        }}>
                            A simple way to structure your story
                        </p>

                        <p style={{
                            color: '#BFB3D0',
                            fontSize: '12px',
                            lineHeight: 1.7,
                            margin: 0
                        }}>
                            Explain the background, your responsibility,
                            the actions you personally took and the final outcome.
                            Use your own real experience.
                        </p>
                    </div>
                </div>

                {/* STAR fields */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr)',
                    gap: '18px',
                    width: '100%'
                }}>
                    {starFields.map(field => (
                        <div
                            key={field.name}
                            style={{
                                width: '100%',
                                minWidth: 0,
                                boxSizing: 'border-box',
                                padding: '16px',
                                borderRadius: '13px',
                                background: 'rgba(255,255,255,0.025)',
                                border: '1px solid rgba(184,160,232,0.13)'
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '9px',
                                marginBottom: '7px'
                            }}>
                                <span style={{
                                    width: '27px',
                                    height: '27px',
                                    minWidth: '27px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '8px',
                                    background: `${sectionColors[field.letter]}20`,
                                    color: sectionColors[field.letter],
                                    fontSize: '13px',
                                    fontWeight: '800'
                                }}>
                                    {field.letter}
                                </span>

                                <label style={{
                                    ...labelStyle,
                                    margin: 0
                                }}>
                                    {field.label} *
                                </label>
                            </div>

                            <p style={{
                                color: '#AFA4BE',
                                fontSize: '11px',
                                lineHeight: 1.55,
                                minHeight: '34px',
                                margin: '0 0 10px'
                            }}>
                                {field.description}
                            </p>

                            <textarea
                                className="star-form-input star-form-textarea"
                                name={field.name}
                                value={formData[field.name]}
                                onChange={handleChange}
                                placeholder={field.placeholder}
                                maxLength={5000}
                                rows={5}
                                required
                                style={inputStyle}
                            />

                            <p style={{
                                color: '#9F93AF',
                                fontSize: '11px',
                                textAlign: 'right',
                                margin: '6px 2px 0'
                            }}>
                                {formData[field.name].length}/5000
                            </p>
                        </div>
                    ))}
                </div>

                {/* HR question linking */}
                <div style={{
                    paddingTop: '21px',
                    borderTop: '1px solid rgba(184,160,232,0.15)'
                }}>
                    <HrQuestionList
                        selectedQuestions={formData.questions}
                        linkedQuestions={linkedQuestions}
                        onChange={(questions) => setFormData(previous => ({
                            ...previous,
                            questions
                        }))}
                    />
                </div>

                {formError && (
                    <div style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: 'rgba(242,139,157,0.1)',
                        border: '1px solid rgba(242,139,157,0.3)',
                        color: '#FFADB9',
                        fontSize: '13px'
                    }}>
                        {formError}
                    </div>
                )}
            </div>

            {/* Sticky footer */}
            <div
                className="star-form-footer"
                style={{
                    position: 'sticky',
                    bottom: 0,
                    zIndex: 5,
                    display: 'flex',
                    justifyContent: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '16px 28px',
                    background: 'rgba(43,35,57,0.98)',
                    backdropFilter: 'blur(14px)',
                    borderTop: '1px solid rgba(184,160,232,0.16)',
                    borderRadius: '0 0 20px 20px'
                }}
            >
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        padding: '11px 18px',
                        background: 'rgba(255,255,255,0.055)',
                        color: '#E9E1F3',
                        border: '1px solid rgba(184,160,232,0.23)',
                        borderRadius: '10px',
                        cursor: saving ? 'not-allowed' : 'pointer',
                        fontWeight: '600'
                    }}
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={saving}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '11px 21px',
                        background: 'linear-gradient(135deg, #CBB8F4, #B8A0E8)',
                        color: '#211B32',
                        border: 'none',
                        borderRadius: '10px',
                        fontWeight: '800',
                        cursor: saving ? 'not-allowed' : 'pointer',
                        opacity: saving ? 0.65 : 1,
                        boxShadow: '0 5px 16px rgba(184,160,232,0.18)'
                    }}
                >
                    <Save size={16} />
                    {saving
                        ? 'Saving...'
                        : initialData
                            ? 'Update Story'
                            : 'Save Story'
                    }
                </button>
            </div>
        </form>
    )
}

export default StarForm