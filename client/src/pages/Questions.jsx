
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'

import Navbar from '../components/Navbar'
import FilterBar from '../components/FilterBar'
import QuestionRow from '../components/QuestionRow'
import RevisitQueue from '../components/RevisitQueue'
import HintButton from '../components/HintButton'

const Questions = () => {

    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedTopic, setSelectedTopic] = useState('')
    const [selectedDifficulty, setSelectedDifficulty] = useState('')
    const [editingQuestion, setEditingQuestion] = useState(null)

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

                setQuestions(questionList)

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

        return topicMatch && difficultyMatch
    })

    const clearFilters = () => {
        setSelectedTopic('')
        setSelectedDifficulty('')
    }

    const handleMarkWeak = async (question) => {

        try {
            setWeakLoadingId(question._id)

            const response = await API.put(
                `/questions/${question._id}/revisit`,
                {
                    action: 'mark-weak'
                }
            )

            const updatedQuestion = response.data.question

            setQuestions((previousQuestions) =>
                previousQuestions.map((item) =>
                    item._id === question._id
                        ? updatedQuestion
                        : item
                )
            )

            toast.success(
                response.data.message ||
                'Question marked weak successfully!'
            )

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

    const handleEditChange = (e) => {

        const { name, value } = e.target

        setEditFormData((previousData) => ({
            ...previousData,
            [name]: value
        }))
    }

    const handleCancelEdit = () => {
        setEditingQuestion(null)
        setEditError('')
    }

    const handleUpdate = async (e) => {

        e.preventDefault()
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
            setEditError('Problem Description cannot exceed 10000 characters.')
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
                    problemDescription: editFormData.problemDescription.trim()
                }
            )

            const updatedQuestion = response.data.question || {
                ...editingQuestion,
                ...editFormData,
                difficulty: editFormData.difficulty
            }

            setQuestions((previousQuestions) =>
                previousQuestions.map((question) =>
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

            setQuestions((previousQuestions) =>
                previousQuestions.filter(
                    (item) => item._id !== question._id
                )
            )

            if (editingQuestion?._id === question._id) {
                setEditingQuestion(null)
            }

            toast.success('Question deleted successfully!')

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
        toast.success(`Hint ${hintData.hintNumber} approved for review!`)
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

                <RevisitQueue />

                <FilterBar
                    topics={topics}
                    selectedTopic={selectedTopic}
                    selectedDifficulty={selectedDifficulty}
                    onTopicChange={setSelectedTopic}
                    onDifficultyChange={setSelectedDifficulty}
                    onClear={clearFilters}
                />

                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px'
                }}>

                    {loading ? (

                        <div className="empty-state aurora-panel">
                            <p>Loading your questions...</p>
                        </div>

                    ) : error ? (

                        <div className="dashboard-error">
                            <span>{error}</span>

                            <button
                                onClick={() => setRefreshKey((key) => key + 1)}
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

                        filteredQuestions.map((question) => (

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

                                    <h2 style={{
                                        color: '#F1ECF8',
                                        fontSize: '20px',
                                        margin: '0 0 20px'
                                    }}>
                                        Edit Question
                                    </h2>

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
                                                        width: '100%',
                                                        padding: '13px 14px',
                                                        boxSizing: 'border-box',
                                                        background: '#30283F',
                                                        color: '#F1ECF8',
                                                        border: '1px solid rgba(184,160,232,0.25)',
                                                        borderRadius: '10px',
                                                        fontSize: '14px',
                                                        outline: 'none',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <option value="" style={{
                                                        background: '#30283F',
                                                        color: '#F1ECF8'
                                                    }}>
                                                        Select Difficulty
                                                    </option>

                                                    <option value="easy" style={{
                                                        background: '#30283F',
                                                        color: '#F1ECF8'
                                                    }}>
                                                        Easy
                                                    </option>

                                                    <option value="medium" style={{
                                                        background: '#30283F',
                                                        color: '#F1ECF8'
                                                    }}>
                                                        Medium
                                                    </option>

                                                    <option value="hard" style={{
                                                        background: '#30283F',
                                                        color: '#F1ECF8'
                                                    }}>
                                                        Hard
                                                    </option>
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
                                                    placeholder="Paste the complete coding problem statement here..."
                                                    maxLength={10000}
                                                    rows={7}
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
                                                    Your Notes
                                                </label>

                                                <textarea
                                                    name="notes"
                                                    value={editFormData.notes}
                                                    onChange={handleEditChange}
                                                    placeholder="Add your approach or notes..."
                                                    rows={3}
                                                    style={{
                                                        ...inputStyle,
                                                        resize: 'vertical'
                                                    }}
                                                />
                                            </div>

                                            {editError && (
                                                <p style={{
                                                    color: '#FF9B9B',
                                                    fontSize: '13px',
                                                    margin: 0
                                                }}>
                                                    {editError}
                                                </p>
                                            )}

                                            <div style={{
                                                display: 'flex',
                                                gap: '10px',
                                                flexWrap: 'wrap'
                                            }}>

                                                <button
                                                    type="submit"
                                                    disabled={editLoading}
                                                    style={{
                                                        padding: '11px 20px',
                                                        background: '#B8A0E8',
                                                        color: '#211B32',
                                                        border: 'none',
                                                        borderRadius: '8px',
                                                        fontWeight: '700',
                                                        cursor: editLoading ? 'not-allowed' : 'pointer'
                                                    }}
                                                >
                                                    {editLoading ? 'Saving...' : 'Save Changes'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={handleCancelEdit}
                                                    disabled={editLoading}
                                                    style={{
                                                        padding: '11px 20px',
                                                        background: 'rgba(255,255,255,0.08)',
                                                        color: '#F1ECF8',
                                                        border: '1px solid rgba(184,160,232,0.25)',
                                                        borderRadius: '8px',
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
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '12px'
                                    }}
                                >

                                    <QuestionRow
                                        question={question}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        onMarkWeak={handleMarkWeak}
                                        weakLoading={weakLoadingId === question._id}
                                    />

                                    <div style={{
                                        paddingLeft: '12px'
                                    }}>
                                        <HintButton
                                            questionTitle={question.title || ''}
                                            topic={question.topic || ''}
                                            studentTried={question.notes || ''}
                                            problemDescription={question.problemDescription || ''}
                                            onSave={(hintData) =>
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

        </div>
    )
}

export default Questions
