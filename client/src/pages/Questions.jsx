
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'

import Navbar from '../components/Navbar'
import FilterBar from '../components/FilterBar'
import QuestionRow from '../components/QuestionRow'
import RevisitQueue from '../components/RevisitQueue'
import HintButton from '../components/HintButton'
import TagFilterBar from '../components/TagFilterBar'
import StickyNotePanel from '../components/StickyNotePanel'
import SelectBox from '../components/SelectBox'
import BulkActionBar from '../components/BulkActionBar'

const Questions = () => {
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedTopic, setSelectedTopic] = useState('')
    const [selectedDifficulty, setSelectedDifficulty] = useState('')
    const [editingQuestion, setEditingQuestion] = useState(null)
    const [showWeakRevisit, setShowWeakRevisit] = useState(false)
    const [weakDueCount, setWeakDueCount] = useState(0)
    const [stickyQuestion, setStickyQuestion] = useState(null)

    const [selectedQuestionIds, setSelectedQuestionIds] = useState([])
    const [bulkDeleting, setBulkDeleting] = useState(false)
    const [bulkError, setBulkError] = useState('')

    const [editFormData, setEditFormData] = useState({
        title: '',
        link: '',
        topic: '',
        difficulty: '',
        notes: '',
        problemDescription: ''
    })

    const [editLoading, setEditLoading] = useState(false)
    const [editError, setEditError] = useState('')
    const [refreshKey, setRefreshKey] = useState(0)
    const [weakLoadingId, setWeakLoadingId] = useState(null)

    const [tags, setTags] = useState([])
    const [tagsLoading, setTagsLoading] = useState(true)
    const [selectedTagId, setSelectedTagId] = useState('')
    const [savingTagsId, setSavingTagsId] = useState(null)

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await API.get('/questions')
                const data = response.data

                const questionList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.questions)
                        ? data.questions
                        : Array.isArray(data.data)
                            ? data.data
                            : []

                const questionsWithNoteStatus = await Promise.all(
                    questionList.map(async (question) => {
                        try {
                            const noteResponse = await API.get(
                                `/questions/${question._id}/sticky`
                            )

                            return {
                                ...question,
                                hasStickyNote: Boolean(
                                    noteResponse.data.note?.text
                                )
                            }
                        } catch (noteError) {
                            console.error(
                                'Unable to load sticky-note status:',
                                noteError
                            )

                            return {
                                ...question,
                                hasStickyNote: false
                            }
                        }
                    })
                )

                setQuestions(questionsWithNoteStatus)
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load questions. Please try again.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchQuestions()
    }, [refreshKey])

    useEffect(() => {
        const fetchTags = async () => {
            try {
                setTagsLoading(true)

                const response = await API.get('/tags')
                const data = response.data

                const tagList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.tags)
                        ? data.tags
                        : []

                setTags(tagList)
            } catch (err) {
                toast.error(
                    err.response?.data?.message ||
                    'Unable to load tags.'
                )
            } finally {
                setTagsLoading(false)
            }
        }

        fetchTags()
    }, [refreshKey])

    useEffect(() => {
        const fetchWeakCount = async () => {
            try {
                const response = await API.get('/questions/revisit')
                const data = response.data

                const questionList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.questions)
                        ? data.questions
                        : []

                setWeakDueCount(questionList.length)
            } catch (err) {
                console.error(
                    'Unable to load weak question count:',
                    err
                )
            }
        }

        fetchWeakCount()
    }, [refreshKey, showWeakRevisit])

    const topics = [
        ...new Set(
            questions
                .map((question) => question.topic)
                .filter(Boolean)
        )
    ]

    const filteredQuestions = questions.filter((question) => {
        const topicMatch = selectedTopic
            ? question.topic === selectedTopic
            : true

        const difficultyMatch = selectedDifficulty
            ? question.difficulty?.toLowerCase() === selectedDifficulty
            : true

        const tagMatch = selectedTagId
            ? (question.tags || []).some(
                tag => String(tag._id) === String(selectedTagId)
            )
            : true

        return topicMatch && difficultyMatch && tagMatch
    })

    const visibleQuestionIds = filteredQuestions.map(
        question => question._id
    )

    const selectedVisibleCount = visibleQuestionIds.filter(
        id => selectedQuestionIds.includes(id)
    ).length

    const allVisibleSelected =
        visibleQuestionIds.length > 0 &&
        selectedVisibleCount === visibleQuestionIds.length

    const someVisibleSelected =
        selectedVisibleCount > 0 &&
        selectedVisibleCount < visibleQuestionIds.length

    const clearFilters = () => {
        setSelectedTopic('')
        setSelectedDifficulty('')
        setSelectedTagId('')
    }

    const handleSaveQuestionTags = async (question, tagIds) => {
        try {
            setSavingTagsId(question._id)

            const response = await API.put(
                `/questions/${question._id}/tags`,
                { tagIds }
            )

            const assignedTags =
                response.data.tags ||
                response.data.question?.tags ||
                []

            setQuestions(previousQuestions =>
                previousQuestions.map(item =>
                    item._id === question._id
                        ? { ...item, tags: assignedTags }
                        : item
                )
            )

            toast.success(
                response.data.message ||
                'Question tags updated successfully!'
            )

            const tagsResponse = await API.get('/tags')
            const tagsData = tagsResponse.data

            setTags(
                Array.isArray(tagsData)
                    ? tagsData
                    : tagsData.tags || []
            )
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to save question tags.'
            )
        } finally {
            setSavingTagsId(null)
        }
    }

    const handleSelectQuestion = (questionId, checked) => {
        setBulkError('')

        setSelectedQuestionIds(previousIds => {
            if (checked) {
                return previousIds.includes(questionId)
                    ? previousIds
                    : [...previousIds, questionId]
            }

            return previousIds.filter(id => id !== questionId)
        })
    }

    const handleSelectAll = (checked) => {
        setBulkError('')

        if (checked) {
            setSelectedQuestionIds(previousIds => [
                ...new Set([
                    ...previousIds,
                    ...visibleQuestionIds
                ])
            ])
        } else {
            setSelectedQuestionIds(previousIds =>
                previousIds.filter(
                    id => !visibleQuestionIds.includes(id)
                )
            )
        }
    }

    const handleClearSelection = () => {
        setSelectedQuestionIds([])
        setBulkError('')
    }

    const confirmBulkDelete = async (toastId) => {
        toast.dismiss(toastId)

        if (selectedQuestionIds.length === 0) return

        try {
            setBulkDeleting(true)
            setBulkError('')

            const idsToDelete = [...selectedQuestionIds]

            const response = await API.post(
                '/questions/bulk-delete',
                {
                    questionIds: idsToDelete
                }
            )

            const deletedIds = new Set(idsToDelete)

            setQuestions(previousQuestions =>
                previousQuestions.filter(
                    question => !deletedIds.has(question._id)
                )
            )

            if (
                editingQuestion &&
                deletedIds.has(editingQuestion._id)
            ) {
                setEditingQuestion(null)
            }

            if (
                stickyQuestion &&
                deletedIds.has(stickyQuestion._id)
            ) {
                setStickyQuestion(null)
            }

            setSelectedQuestionIds([])
            setBulkError('')

            toast.success(
                response.data.message ||
                `${response.data.deletedCount || idsToDelete.length} questions deleted successfully!`
            )

            setRefreshKey(key => key + 1)
        } catch (err) {
            const message =
                err.response?.data?.message ||
                'Unable to delete selected questions. Please try again.'

            setBulkError(message)
            toast.error(message)
        } finally {
            setBulkDeleting(false)
        }
    }

    const handleBulkDelete = () => {
        if (
            selectedQuestionIds.length === 0 ||
            bulkDeleting
        ) {
            return
        }

        toast((t) => (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                minWidth: '250px'
            }}>
                <div>
                    <p style={{
                        color: '#F1ECF8',
                        fontWeight: '700',
                        margin: '0 0 5px'
                    }}>
                        Delete selected questions?
                    </p>

                    <p style={{
                        color: '#C5B9D0',
                        fontSize: '13px',
                        margin: 0
                    }}>
                        Are you sure you want to delete {selectedQuestionIds.length} selected question{selectedQuestionIds.length !== 1 ? 's' : ''}? This action cannot be undone.
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap'
                }}>
                    <button
                        onClick={() => confirmBulkDelete(t.id)}
                        style={{
                            padding: '8px 14px',
                            background: '#D5A5CB',
                            color: '#211B32',
                            border: 'none',
                            borderRadius: '7px',
                            fontWeight: '700',
                            cursor: 'pointer'
                        }}
                    >
                        Yes, Delete All
                    </button>

                    <button
                        onClick={() => toast.dismiss(t.id)}
                        style={{
                            padding: '8px 14px',
                            background: 'rgba(255,255,255,0.08)',
                            color: '#F1ECF8',
                            border: '1px solid rgba(184,160,232,0.25)',
                            borderRadius: '7px',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        ), {
            duration: Infinity,
            style: {
                background: '#30283F',
                border: '1px solid rgba(184,160,232,0.3)',
                borderRadius: '12px',
                padding: '16px'
            }
        })
    }

    const handleMarkWeak = async (question) => {
        try {
            setWeakLoadingId(question._id)

            const response = await API.put(
                `/questions/${question._id}/revisit`,
                { action: 'mark-weak' }
            )

            const updatedQuestion = response.data.question

            setQuestions(previousQuestions =>
                previousQuestions.map(item =>
                    item._id === question._id
                        ? updatedQuestion
                        : item
                )
            )

            toast.success(
                response.data.message ||
                'Question marked weak successfully!'
            )

            setRefreshKey(key => key + 1)
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to mark question as weak.'
            )
        } finally {
            setWeakLoadingId(null)
        }
    }

    const handleEdit = (question) => {
        setEditingQuestion(question)

        setEditFormData({
            title: question.title || '',
            link: question.link || '',
            topic: question.topic || '',
            difficulty: (question.difficulty || '').trim().toLowerCase(),
            notes: question.notes || '',
            problemDescription: question.problemDescription || ''
        })

        setEditError('')
    }

    const handleEditChange = (event) => {
        const { name, value } = event.target

        setEditFormData(previousData => ({
            ...previousData,
            [name]: value
        }))
    }

    const handleCancelEdit = () => {
        setEditingQuestion(null)
        setEditError('')
    }

    const handleUpdate = async (event) => {
        event.preventDefault()
        setEditError('')

        if (
            !editFormData.title.trim() ||
            !editFormData.link.trim() ||
            !editFormData.topic.trim() ||
            !editFormData.difficulty
        ) {
            setEditError('Please fill in all required fields.')
            return
        }

        if (editFormData.problemDescription.length > 10000) {
            setEditError(
                'Problem Description cannot exceed 10000 characters.'
            )
            return
        }

        setEditLoading(true)

        try {
            const response = await API.put(
                `/questions/${editingQuestion._id}`,
                {
                    title: editFormData.title.trim(),
                    link: editFormData.link.trim(),
                    topic: editFormData.topic.trim(),
                    difficulty: editFormData.difficulty,
                    notes: editFormData.notes.trim(),
                    problemDescription:
                        editFormData.problemDescription.trim()
                }
            )

            const updatedQuestion = response.data.question || {
                ...editingQuestion,
                ...editFormData,
                difficulty: editFormData.difficulty
            }

            setQuestions(previousQuestions =>
                previousQuestions.map(question =>
                    question._id === editingQuestion._id
                        ? updatedQuestion
                        : question
                )
            )

            setEditingQuestion(null)
            setEditError('')

            toast.success('Question updated successfully!')
        } catch (err) {
            setEditError(
                err.response?.data?.message ||
                'Unable to update the question. Please try again.'
            )
        } finally {
            setEditLoading(false)
        }
    }

    const confirmDelete = async (question, toastId) => {
        toast.dismiss(toastId)

        try {
            await API.delete(`/questions/${question._id}`)

            setQuestions(previousQuestions =>
                previousQuestions.filter(
                    item => item._id !== question._id
                )
            )

            setSelectedQuestionIds(previousIds =>
                previousIds.filter(id => id !== question._id)
            )

            if (editingQuestion?._id === question._id) {
                setEditingQuestion(null)
            }

            if (stickyQuestion?._id === question._id) {
                setStickyQuestion(null)
            }

            toast.success('Question deleted successfully!')
            setRefreshKey(key => key + 1)
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to delete the question.'
            )
        }
    }

    const handleDelete = (question) => {
        toast((t) => (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                minWidth: '230px'
            }}>
                <div>
                    <p style={{
                        color: '#F1ECF8',
                        fontWeight: '700',
                        margin: '0 0 5px'
                    }}>
                        Delete this question?
                    </p>

                    <p style={{
                        color: '#C5B9D0',
                        fontSize: '13px',
                        margin: 0
                    }}>
                        {question.title}
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    gap: '10px'
                }}>
                    <button
                        onClick={() => confirmDelete(question, t.id)}
                        style={{
                            padding: '8px 14px',
                            background: '#D5A5CB',
                            color: '#211B32',
                            border: 'none',
                            borderRadius: '7px',
                            fontWeight: '700',
                            cursor: 'pointer'
                        }}
                    >
                        Yes, Delete
                    </button>

                    <button
                        onClick={() => toast.dismiss(t.id)}
                        style={{
                            padding: '8px 14px',
                            background: 'rgba(255,255,255,0.08)',
                            color: '#F1ECF8',
                            border: '1px solid rgba(184,160,232,0.25)',
                            borderRadius: '7px',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        ), {
            duration: Infinity,
            style: {
                background: '#30283F',
                border: '1px solid rgba(184,160,232,0.3)',
                borderRadius: '12px',
                padding: '16px'
            }
        })
    }

    const handleHintApproval = (question, hintData) => {
        toast.success(
            `Hint ${hintData.hintNumber} approved for review!`
        )
    }

    const handleStickyNoteSaved = (questionId, hasNote) => {
        setQuestions(previousQuestions =>
            previousQuestions.map(question =>
                question._id === questionId
                    ? { ...question, hasStickyNote: hasNote }
                    : question
            )
        )
    }

    const inputStyle = {
        width: '100%',
        padding: '11px 13px',
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(184,160,232,0.25)',
        borderRadius: '8px',
        color: '#F1ECF8',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    const labelStyle = {
        display: 'block',
        color: '#D8CCE8',
        fontSize: '13px',
        fontWeight: '600',
        marginBottom: '7px'
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div className="dashboard-welcome">
                    <div>
                        <p className="dashboard-eyebrow">
                            YOUR CODING LIBRARY
                        </p>

                        <h1>My Questions</h1>

                        <p>
                            Manage, organize and review all your solved
                            coding questions in one place.
                        </p>
                    </div>
                </div>

                <div style={{
                    padding: '22px',
                    marginBottom: '25px',
                    background: 'linear-gradient(135deg, rgba(184,160,232,0.18), rgba(213,165,203,0.10))',
                    border: '1px solid rgba(184,160,232,0.25)',
                    borderRadius: '16px',
                    boxShadow: '0 0 25px rgba(184,160,232,0.08)'
                }}>
                    <p style={{
                        color: '#C5B9D0',
                        fontSize: '14px',
                        margin: '0 0 8px'
                    }}>
                        Total Questions
                    </p>

                    <h2 style={{
                        color: '#B8A0E8',
                        fontSize: '32px',
                        margin: 0
                    }}>
                        {questions.length}
                    </h2>
                </div>

                <div style={{
                    marginBottom: '24px',
                    borderRadius: '15px',
                    overflow: 'hidden',
                    background: 'linear-gradient(120deg, rgba(103,79,145,0.35), rgba(61,48,83,0.85))',
                    border: '1px solid rgba(184,160,232,0.65)',
                    boxShadow: '0 0 22px rgba(184,160,232,0.16)'
                }}>
                    <button
                        type="button"
                        onClick={() => setShowWeakRevisit(!showWeakRevisit)}
                        aria-expanded={showWeakRevisit}
                        style={{
                            width: '100%',
                            padding: '19px 22px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '15px',
                            background: 'transparent',
                            border: 'none',
                            color: '#F1ECF8',
                            cursor: 'pointer',
                            textAlign: 'left'
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px'
                        }}>
                            <div style={{
                                width: '43px',
                                height: '43px',
                                minWidth: '43px',
                                borderRadius: '12px',
                                background: 'rgba(184,160,232,0.22)',
                                border: '1px solid rgba(184,160,232,0.55)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <span style={{
                                    color: '#D8C8FF',
                                    fontSize: '23px'
                                }}>
                                    ↻
                                </span>
                            </div>

                            <div>
                                <span style={{
                                    display: 'block',
                                    fontSize: '16px',
                                    fontWeight: '750',
                                    color: '#F1ECF8'
                                }}>
                                    Weak Question Revisit
                                </span>

                                <span style={{
                                    display: 'block',
                                    marginTop: '5px',
                                    fontSize: '12px',
                                    color: '#D0C4E3'
                                }}>
                                    SMART REVISION · Review your weak questions
                                </span>
                            </div>
                        </div>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                        }}>
                            <span style={{
                                padding: '7px 12px',
                                borderRadius: '8px',
                                background: 'rgba(184,160,232,0.23)',
                                border: '1px solid rgba(184,160,232,0.5)',
                                color: '#E4D8FF',
                                fontSize: '12px',
                                fontWeight: '750',
                                whiteSpace: 'nowrap'
                            }}>
                                {weakDueCount} Due
                            </span>

                            <span style={{
                                color: '#D8C8FF',
                                fontSize: '20px',
                                transform: showWeakRevisit
                                    ? 'rotate(180deg)'
                                    : 'rotate(0deg)',
                                transition: 'transform 0.2s ease'
                            }}>
                                ⌄
                            </span>
                        </div>
                    </button>

                    {showWeakRevisit && (
                        <div style={{
                            padding: '0 16px 16px',
                            borderTop: '1px solid rgba(184,160,232,0.3)',
                            background: 'rgba(25,20,38,0.35)'
                        }}>
                            <RevisitQueue />
                        </div>
                    )}
                </div>

                <FilterBar
                    topics={topics}
                    selectedTopic={selectedTopic}
                    selectedDifficulty={selectedDifficulty}
                    onTopicChange={setSelectedTopic}
                    onDifficultyChange={setSelectedDifficulty}
                    onClear={clearFilters}
                />

                <TagFilterBar
                    tags={tags}
                    selectedTagId={selectedTagId}
                    onSelect={setSelectedTagId}
                    loading={tagsLoading}
                />

                {!loading && !error && filteredQuestions.length > 0 && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        margin: '18px 0 12px',
                        padding: '12px 15px',
                        background: 'rgba(48,40,63,0.65)',
                        border: '1px solid rgba(184,160,232,0.2)',
                        borderRadius: '10px'
                    }}>
                        <SelectBox
                            checked={allVisibleSelected}
                            indeterminate={someVisibleSelected}
                            onChange={handleSelectAll}
                            disabled={bulkDeleting}
                            label="Select all visible questions"
                        />

                        <span style={{
                            color: '#D8CCE8',
                            fontSize: '13px',
                            fontWeight: '600'
                        }}>
                            Select all visible questions
                        </span>
                    </div>
                )}

                <BulkActionBar
                    selectedCount={selectedQuestionIds.length}
                    onDelete={handleBulkDelete}
                    onClear={handleClearSelection}
                    loading={bulkDeleting}
                    error={bulkError}
                />

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '18px'
                }}>
                    {loading ? (
                        <div className="empty-state aurora-panel">
                            <p>Loading your questions...</p>
                        </div>
                    ) : error ? (
                        <div className="dashboard-error">
                            <span>{error}</span>

                            <button
                                onClick={() => setRefreshKey(key => key + 1)}
                            >
                                Try Again
                            </button>
                        </div>
                    ) : questions.length === 0 ? (
                        <div className="aurora-panel empty-state">
                            <div className="empty-icon">+</div>

                            <p>No questions yet</p>

                            <span>
                                Start adding coding questions to track your preparation.
                            </span>
                        </div>
                    ) : filteredQuestions.length === 0 ? (
                        <div className="aurora-panel empty-state">
                            <p>No questions found</p>

                            <span>
                                Try changing or clearing your selected filters.
                            </span>
                        </div>
                    ) : (
                        filteredQuestions.map(question => (
                            editingQuestion?._id === question._id ? (
                                <div
                                    key={question._id}
                                    style={{
                                        padding: '22px',
                                        background: 'rgba(48,40,63,0.85)',
                                        border: '1px solid rgba(184,160,232,0.35)',
                                        borderRadius: '16px',
                                        boxShadow: '0 0 25px rgba(184,160,232,0.08)'
                                    }}
                                >
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        marginBottom: '20px'
                                    }}>
                                        <SelectBox
                                            checked={selectedQuestionIds.includes(question._id)}
                                            onChange={checked =>
                                                handleSelectQuestion(question._id, checked)
                                            }
                                            disabled={bulkDeleting}
                                            label={`Select ${question.title}`}
                                        />

                                        <h2 style={{
                                            color: '#F1ECF8',
                                            fontSize: '20px',
                                            margin: 0
                                        }}>
                                            Edit Question
                                        </h2>
                                    </div>

                                    <form onSubmit={handleUpdate}>
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '16px'
                                        }}>
                                            <div>
                                                <label style={labelStyle}>
                                                    Question Title *
                                                </label>

                                                <input
                                                    type="text"
                                                    name="title"
                                                    value={editFormData.title}
                                                    onChange={handleEditChange}
                                                    required
                                                    style={inputStyle}
                                                />
                                            </div>

                                            <div>
                                                <label style={labelStyle}>
                                                    Problem Link *
                                                </label>

                                                <input
                                                    type="url"
                                                    name="link"
                                                    value={editFormData.link}
                                                    onChange={handleEditChange}
                                                    required
                                                    style={inputStyle}
                                                />
                                            </div>

                                            <div>
                                                <label style={labelStyle}>
                                                    Topic *
                                                </label>

                                                <input
                                                    type="text"
                                                    name="topic"
                                                    value={editFormData.topic}
                                                    onChange={handleEditChange}
                                                    required
                                                    style={inputStyle}
                                                />
                                            </div>

                                            <div>
                                                <label style={labelStyle}>
                                                    Difficulty *
                                                </label>

                                                <select
                                                    name="difficulty"
                                                    value={editFormData.difficulty}
                                                    onChange={handleEditChange}
                                                    required
                                                    style={{
                                                        ...inputStyle,
                                                        background: '#30283F',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <option value="">
                                                        Select difficulty
                                                    </option>
                                                    <option value="easy">Easy</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="hard">Hard</option>
                                                </select>
                                            </div>

                                            <div>
                                                <label style={labelStyle}>
                                                    Problem Description
                                                </label>

                                                <textarea
                                                    name="problemDescription"
                                                    value={editFormData.problemDescription}
                                                    onChange={handleEditChange}
                                                    rows="5"
                                                    maxLength="10000"
                                                    style={{
                                                        ...inputStyle,
                                                        resize: 'vertical',
                                                        lineHeight: '1.6'
                                                    }}
                                                />

                                                <p style={{
                                                    color: '#AFA4BE',
                                                    fontSize: '12px',
                                                    margin: '5px 0 0',
                                                    textAlign: 'right'
                                                }}>
                                                    {editFormData.problemDescription.length}/10000 characters
                                                </p>
                                            </div>

                                            <div>
                                                <label style={labelStyle}>
                                                    Notes
                                                </label>

                                                <textarea
                                                    name="notes"
                                                    value={editFormData.notes}
                                                    onChange={handleEditChange}
                                                    rows="3"
                                                    style={{
                                                        ...inputStyle,
                                                        resize: 'vertical'
                                                    }}
                                                />
                                            </div>

                                            {editError && (
                                                <p style={{
                                                    color: '#F28B9D',
                                                    fontSize: '13px',
                                                    margin: 0
                                                }}>
                                                    {editError}
                                                </p>
                                            )}

                                            <div style={{
                                                display: 'flex',
                                                flexWrap: 'wrap',
                                                gap: '10px'
                                            }}>
                                                <button
                                                    type="submit"
                                                    disabled={editLoading}
                                                    style={{
                                                        padding: '11px 20px',
                                                        background: '#B8A0E8',
                                                        color: '#211B32',
                                                        border: 'none',
                                                        borderRadius: '9px',
                                                        fontWeight: '700',
                                                        cursor: 'pointer',
                                                        opacity: editLoading ? 0.6 : 1
                                                    }}
                                                >
                                                    {editLoading ? 'Saving...' : 'Save Changes'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={handleCancelEdit}
                                                    style={{
                                                        padding: '11px 20px',
                                                        background: 'rgba(255,255,255,0.06)',
                                                        color: '#F1ECF8',
                                                        border: '1px solid rgba(184,160,232,0.25)',
                                                        borderRadius: '9px',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div
                                    key={question._id}
                                    style={{
                                        width: '100%',
                                        minWidth: 0
                                    }}
                                >
                                    <QuestionRow
                                        question={question}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        onMarkWeak={handleMarkWeak}
                                        weakLoading={weakLoadingId === question._id}
                                        tags={tags}
                                        onSaveTags={handleSaveQuestionTags}
                                        savingTags={savingTagsId === question._id}
                                        selected={selectedQuestionIds.includes(question._id)}
                                        onSelect={checked =>
                                            handleSelectQuestion(question._id, checked)
                                        }
                                        onOpenNote={() => setStickyQuestion(question)}
                                        bulkDeleting={bulkDeleting}
                                    />

                                    <div style={{
                                        padding: '10px 0 0 12px'
                                    }}>
                                        <HintButton
                                            questionTitle={question.title || ''}
                                            topic={question.topic || ''}
                                            studentTried={question.notes || ''}
                                            problemDescription={question.problemDescription || ''}
                                            onSave={hintData =>
                                                handleHintApproval(question, hintData)
                                            }
                                        />
                                    </div>
                                </div>
                            )
                        ))
                    )}
                </div>

                {!loading && !error && questions.length > 0 && (
                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '13px',
                        marginTop: '20px',
                        textAlign: 'right'
                    }}>
                        Showing {filteredQuestions.length} of {questions.length} questions
                    </p>
                )}
            </main>

            {stickyQuestion && (
                <StickyNotePanel
                    question={stickyQuestion}
                    onClose={() => setStickyQuestion(null)}
                    onSaved={hasNote =>
                        handleStickyNoteSaved(stickyQuestion._id, hasNote)
                    }
                />
            )}
        </div>
    )
}

export default Questions
