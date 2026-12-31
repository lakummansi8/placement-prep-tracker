
import { useEffect, useState, useRef } from 'react'
import { Lightbulb, Plus, BookOpen, Target, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import LessonCardItem from '../components/LessonCardItem'
import TopReasonBar from '../components/TopReasonBar'

const initialForm = {
    companyId: '',
    round: '',
    reason: '',
    nextStep: ''
}

function LessonBoardPage() {
    const [lessons, setLessons] = useState([])
    const [companies, setCompanies] = useState([])
    const [formData, setFormData] = useState(initialForm)

    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [updatingLessonId, setUpdatingLessonId] = useState(null)

    const [error, setError] = useState('')

    const formRef = useRef(null)

    // Fetch lesson cards
    const fetchLessons = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await API.get('/lessons')

            setLessons(
                Array.isArray(response.data.lessons)
                    ? response.data.lessons
                    : []
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load lesson cards.'
            )
        } finally {
            setLoading(false)
        }
    }

    // Fetch companies
    const fetchCompanies = async () => {
        try {
            const response = await API.get('/companies')

            setCompanies(
                Array.isArray(response.data)
                    ? response.data
                    : []
            )
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to load companies.'
            )
        }
    }

    useEffect(() => {
        fetchLessons()
        fetchCompanies()
    }, [])

    // Scroll to form when editing
    useEffect(() => {
        if (showForm && editingId) {
            formRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            })
        }
    }, [showForm, editingId])

    // Selected company and its actual interview rounds
    const selectedCompany = companies.find(
        company => company._id === formData.companyId
    )

    const availableRounds = Array.isArray(selectedCompany?.rounds)
        ? selectedCompany.rounds
        : []

    // Handle inputs
    const handleChange = (e) => {
        const { name, value } = e.target

        if (name === 'companyId') {
            setFormData({
                ...formData,
                companyId: value,
                round: ''
            })
            return
        }

        setFormData({
            ...formData,
            [name]: value
        })
    }

    // Reset form
    const resetForm = () => {
        setFormData(initialForm)
        setEditingId(null)
        setShowForm(false)
        setError('')
    }

    // Add lesson
    const handleAdd = () => {
        setFormData(initialForm)
        setEditingId(null)
        setError('')
        setShowForm(true)
    }

    // Save or update lesson
    const handleSubmit = async (e) => {
        e.preventDefault()

        setSaving(true)
        setError('')

        try {
            const data = {
                companyId: formData.companyId,
                round: formData.round.trim(),
                reason: formData.reason.trim(),
                nextStep: formData.nextStep.trim()
            }

            if (editingId) {
                await API.put(`/lessons/${editingId}`, data)
                toast.success('Lesson card updated successfully!')
            } else {
                await API.post('/lessons', data)
                toast.success('Lesson card added successfully!')
            }

            resetForm()
            await fetchLessons()
        } catch (err) {
            const message =
                err.response?.data?.message ||
                'Failed to save lesson card.'

            setError(message)
            toast.error(message)
        } finally {
            setSaving(false)
        }
    }

    // Edit lesson
    const handleEdit = (lesson) => {
        const companyId =
            lesson.companyId?._id || lesson.companyId || ''

        setFormData({
            companyId,
            round: lesson.round || '',
            reason: lesson.reason || '',
            nextStep: lesson.nextStep || ''
        })

        setEditingId(lesson._id)
        setShowForm(true)
        setError('')
    }

    // Toggle completion
    const handleToggleDone = async (lesson) => {
        try {
            setUpdatingLessonId(lesson._id)

            await API.put(`/lessons/${lesson._id}`, {
                done: !lesson.done
            })

            toast.success(
                lesson.done
                    ? 'Lesson marked as not done.'
                    : 'Lesson marked as completed!'
            )

            await fetchLessons()
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Failed to update lesson status.'
            )
        } finally {
            setUpdatingLessonId(null)
        }
    }

    // Most common rejection reason
    const getMostCommonReason = () => {
        if (lessons.length === 0) {
            return { reason: '', count: 0 }
        }

        const reasonCounts = {}

        lessons.forEach(lesson => {
            const originalReason = lesson.reason?.trim()

            if (!originalReason) return

            const normalizedReason = originalReason
                .toLowerCase()
                .replace(/\s+/g, ' ')

            if (!reasonCounts[normalizedReason]) {
                reasonCounts[normalizedReason] = {
                    reason: originalReason,
                    count: 0
                }
            }

            reasonCounts[normalizedReason].count++
        })

        return Object.values(reasonCounts)
            .sort((a, b) => b.count - a.count)[0] || {
                reason: '',
                count: 0
            }
    }

    const mostCommonReason = getMostCommonReason()

    const completedLessons = lessons.filter(
        lesson => lesson.done
    ).length

    const pendingLessons = lessons.length - completedLessons

    const inputStyle = {
        width: '100%',
        padding: '12px 14px',
        borderRadius: '10px',
        border: '1px solid rgba(184,160,232,0.25)',
        background: 'rgba(255,255,255,0.045)',
        color: '#F0EAF7',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
    }

    const labelStyle = {
        display: 'block',
        marginBottom: '8px',
        color: '#D5C9E8',
        fontSize: '13px',
        fontWeight: '600'
    }

    const buttonStyle = {
        borderRadius: '9px',
        padding: '9px 14px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
    }

    // Attractive empty state
    const EmptyState = () => (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '55px 20px 45px',
            borderRadius: '16px',
            border: '1px dashed rgba(184,160,232,0.28)',
            background: 'linear-gradient(145deg, rgba(184,160,232,0.07), rgba(213,165,203,0.045))'
        }}>
            <div style={{
                width: '86px',
                height: '86px',
                borderRadius: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(184,160,232,0.20), rgba(213,165,203,0.16))',
                border: '1px solid rgba(184,160,232,0.25)',
                marginBottom: '25px',
                boxShadow: '0 12px 35px rgba(0,0,0,0.12)'
            }}>
                <Lightbulb
                    size={42}
                    color="#D5A5CB"
                    strokeWidth={1.5}
                />
            </div>

            <span style={{
                color: '#B8A0E8',
                fontSize: '11px',
                fontWeight: '700',
                letterSpacing: '2px',
                marginBottom: '12px'
            }}>
                YOUR GROWTH STARTS HERE
            </span>

            <h3 style={{
                color: '#F1ECF8',
                fontSize: '23px',
                fontWeight: '700',
                margin: '0 0 12px',
                letterSpacing: '-0.4px'
            }}>
                Every Experience Teaches Something
            </h3>

            <p style={{
                color: '#BDB0D0',
                fontSize: '14px',
                lineHeight: '1.8',
                maxWidth: '470px',
                margin: '0 0 25px'
            }}>
                Your lesson board is waiting for its first entry.
                Record interview feedback, understand what went wrong,
                and turn every experience into a better preparation strategy.
            </p>

            <button
                type="button"
                onClick={handleAdd}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '9px',
                    padding: '13px 22px',
                    border: 'none',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                    color: '#211B32',
                    fontSize: '14px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: '0 7px 20px rgba(184,160,232,0.16)'
                }}
            >
                <Plus size={18} />
                Create Your First Lesson
            </button>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '12px',
                width: '100%',
                maxWidth: '650px',
                marginTop: '42px'
            }}>
                <div style={{
                    padding: '16px 12px',
                    background: 'rgba(184,160,232,0.07)',
                    border: '1px solid rgba(184,160,232,0.13)',
                    borderRadius: '12px'
                }}>
                    <BookOpen size={21} color="#B8A0E8" />

                    <p style={{
                        color: '#E0D8EB',
                        fontSize: '12px',
                        fontWeight: '600',
                        margin: '10px 0 5px'
                    }}>
                        Record Feedback
                    </p>

                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '11px',
                        margin: 0,
                        lineHeight: '1.5'
                    }}>
                        Save what happened in each interview.
                    </p>
                </div>

                <div style={{
                    padding: '16px 12px',
                    background: 'rgba(213,165,203,0.06)',
                    border: '1px solid rgba(213,165,203,0.13)',
                    borderRadius: '12px'
                }}>
                    <Target size={21} color="#D5A5CB" />

                    <p style={{
                        color: '#E0D8EB',
                        fontSize: '12px',
                        fontWeight: '600',
                        margin: '10px 0 5px'
                    }}>
                        Find Weak Areas
                    </p>

                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '11px',
                        margin: 0,
                        lineHeight: '1.5'
                    }}>
                        Understand where you need improvement.
                    </p>
                </div>

                <div style={{
                    padding: '16px 12px',
                    background: 'rgba(168,216,203,0.05)',
                    border: '1px solid rgba(168,216,203,0.13)',
                    borderRadius: '12px'
                }}>
                    <TrendingUp size={21} color="#A8D8CB" />

                    <p style={{
                        color: '#E0D8EB',
                        fontSize: '12px',
                        fontWeight: '600',
                        margin: '10px 0 5px'
                    }}>
                        Track Improvement
                    </p>

                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '11px',
                        margin: 0,
                        lineHeight: '1.5'
                    }}>
                        Turn your next steps into completed lessons.
                    </p>
                </div>
            </div>
        </div>
    )

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div style={{
                    maxWidth: '1080px',
                    margin: '0 auto'
                }}>

                    {/* Page Heading */}
                    <div style={{ marginBottom: '30px' }}>
                        <p className="dashboard-eyebrow">
                            CAREER GROWTH
                        </p>

                        <h1 style={{
                            fontSize: '32px',
                            fontWeight: '700',
                            color: '#F0EAF7',
                            margin: '8px 0',
                            letterSpacing: '-0.8px'
                        }}>
                            Rejection to Lesson Board
                        </h1>

                        <p style={{
                            color: '#BDB0D0',
                            fontSize: '14px',
                            margin: 0,
                            lineHeight: '1.6'
                        }}>
                            Turn every rejection into a learning opportunity.
                            Record what went wrong and what you will improve next.
                        </p>
                    </div>

                    {/* Statistics */}
                    {!loading && lessons.length > 0 && (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                            gap: '14px',
                            marginBottom: '24px'
                        }}>
                            <div style={{
                                padding: '18px',
                                borderRadius: '13px',
                                background: 'rgba(184,160,232,0.08)',
                                border: '1px solid rgba(184,160,232,0.16)'
                            }}>
                                <p style={{
                                    color: '#AFA4BE',
                                    fontSize: '12px',
                                    margin: '0 0 8px'
                                }}>
                                    Total Lessons
                                </p>

                                <h3 style={{
                                    color: '#B8A0E8',
                                    fontSize: '25px',
                                    margin: 0
                                }}>
                                    {lessons.length}
                                </h3>
                            </div>

                            <div style={{
                                padding: '18px',
                                borderRadius: '13px',
                                background: 'rgba(168,216,203,0.07)',
                                border: '1px solid rgba(168,216,203,0.15)'
                            }}>
                                <p style={{
                                    color: '#AFA4BE',
                                    fontSize: '12px',
                                    margin: '0 0 8px'
                                }}>
                                    Completed
                                </p>

                                <h3 style={{
                                    color: '#A8D8CB',
                                    fontSize: '25px',
                                    margin: 0
                                }}>
                                    {completedLessons}
                                </h3>
                            </div>

                            <div style={{
                                padding: '18px',
                                borderRadius: '13px',
                                background: 'rgba(213,165,203,0.07)',
                                border: '1px solid rgba(213,165,203,0.15)'
                            }}>
                                <p style={{
                                    color: '#AFA4BE',
                                    fontSize: '12px',
                                    margin: '0 0 8px'
                                }}>
                                    Pending Improvements
                                </p>

                                <h3 style={{
                                    color: '#D5A5CB',
                                    fontSize: '25px',
                                    margin: 0
                                }}>
                                    {pendingLessons}
                                </h3>
                            </div>
                        </div>
                    )}

                    {/* Most Common Reason */}
                    {!loading && (
                        <div style={{ marginBottom: '24px' }}>
                            <TopReasonBar
                                reason={mostCommonReason.reason}
                                count={mostCommonReason.count}
                            />
                        </div>
                    )}

                    {/* Add Lesson Button */}
                    {lessons.length > 0 && (
                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginBottom: '22px'
                        }}>
                            <button
                                type="button"
                                onClick={() => {
                                    if (showForm) {
                                        resetForm()
                                    } else {
                                        handleAdd()
                                    }
                                }}
                                style={{
                                    ...buttonStyle,
                                    padding: '11px 19px',
                                    border: 'none',
                                    background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                    color: '#211B32'
                                }}
                            >
                                {showForm ? '✕ Close' : '+ Add Lesson'}
                            </button>
                        </div>
                    )}

                    {/* Add / Edit Form */}
                    {showForm && (
                        <section
                            ref={formRef}
                            className="aurora-panel"
                            style={{
                                padding: '25px',
                                marginBottom: '24px',
                                border: '1px solid rgba(184,160,232,0.2)',
                                borderRadius: '16px',
                                scrollMarginTop: '25px'
                            }}
                        >
                            <p className="dashboard-eyebrow">
                                LESSON DETAILS
                            </p>

                            <h2 style={{
                                color: '#F0EAF7',
                                marginBottom: '22px'
                            }}>
                                {editingId
                                    ? 'Edit Lesson Card'
                                    : 'Create New Lesson Card'}
                            </h2>

                            <form onSubmit={handleSubmit}>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                    gap: '18px'
                                }}>
                                    {/* Company */}
                                    <div>
                                        <label style={labelStyle}>
                                            Company
                                        </label>

                                        <select
                                            style={{
                                                ...inputStyle,
                                                colorScheme: 'dark'
                                            }}
                                            name="companyId"
                                            value={formData.companyId}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                Select Company
                                            </option>

                                            {companies.map(company => (
                                                <option
                                                    key={company._id}
                                                    value={company._id}
                                                >
                                                    {company.name}
                                                </option>
                                            ))}
                                        </select>

                                        {companies.length === 0 && (
                                            <p style={{
                                                color: '#BDB0D0',
                                                fontSize: '12px',
                                                marginTop: '7px'
                                            }}>
                                                Add a company first from the Companies page.
                                            </p>
                                        )}
                                    </div>

                                    {/* Interview Round */}
                                    <div>
                                        <label style={labelStyle}>
                                            Interview Round
                                        </label>

                                        <select
                                            style={{
                                                ...inputStyle,
                                                colorScheme: 'dark',
                                                cursor: formData.companyId
                                                    ? 'pointer'
                                                    : 'not-allowed',
                                                opacity: formData.companyId
                                                    ? 1
                                                    : 0.6
                                            }}
                                            name="round"
                                            value={formData.round}
                                            onChange={handleChange}
                                            required
                                            disabled={!formData.companyId}
                                        >
                                            <option value="">
                                                {!formData.companyId
                                                    ? 'Select a company first'
                                                    : 'Select Interview Round'}
                                            </option>

                                            {availableRounds.map((round, index) => (
                                                <option
                                                    key={`${round}-${index}`}
                                                    value={round}
                                                >
                                                    {round}
                                                </option>
                                            ))}
                                        </select>

                                        {formData.companyId &&
                                            availableRounds.length === 0 && (
                                                <p style={{
                                                    color: '#BDB0D0',
                                                    fontSize: '12px',
                                                    marginTop: '7px'
                                                }}>
                                                    No interview rounds added for this company.
                                                    Add rounds in the Companies page first.
                                                </p>
                                            )}
                                    </div>
                                </div>

                                {/* Rejection Reason */}
                                <div style={{ marginTop: '20px' }}>
                                    <label style={labelStyle}>
                                        Why were you rejected?
                                    </label>

                                    <textarea
                                        style={{
                                            ...inputStyle,
                                            minHeight: '110px',
                                            resize: 'vertical',
                                            lineHeight: '1.6'
                                        }}
                                        name="reason"
                                        placeholder="Write the reason for rejection..."
                                        value={formData.reason}
                                        onChange={handleChange}
                                        maxLength={1000}
                                        required
                                    />
                                </div>

                                {/* Next Improvement */}
                                <div style={{ marginTop: '20px' }}>
                                    <label style={labelStyle}>
                                        What will you improve next?
                                    </label>

                                    <textarea
                                        style={{
                                            ...inputStyle,
                                            minHeight: '110px',
                                            resize: 'vertical',
                                            lineHeight: '1.6'
                                        }}
                                        name="nextStep"
                                        placeholder="Write the action you will take to improve..."
                                        value={formData.nextStep}
                                        onChange={handleChange}
                                        maxLength={1000}
                                        required
                                    />
                                </div>

                                {error && (
                                    <p
                                        className="dashboard-error"
                                        style={{ marginTop: '15px' }}
                                    >
                                        {error}
                                    </p>
                                )}

                                {/* Form Buttons */}
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '10px',
                                    marginTop: '24px'
                                }}>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            ...buttonStyle,
                                            padding: '11px 20px',
                                            border: 'none',
                                            background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                            color: '#211B32',
                                            opacity: saving ? 0.6 : 1
                                        }}
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingId
                                                ? 'Update Lesson'
                                                : 'Save Lesson'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        style={{
                                            ...buttonStyle,
                                            padding: '11px 20px',
                                            border: '1px solid rgba(184,160,232,0.3)',
                                            background: 'transparent',
                                            color: '#D5C9E8'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}

                    {/* Lesson Cards */}
                    <section
                        className="aurora-panel"
                        style={{
                            padding: '25px',
                            borderRadius: '16px'
                        }}
                    >
                        <p className="dashboard-eyebrow">
                            YOUR LEARNING HISTORY
                        </p>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '12px',
                            marginBottom: '22px'
                        }}>
                            <h2 style={{
                                color: '#F0EAF7',
                                margin: 0
                            }}>
                                All Lessons
                            </h2>

                            <span style={{
                                color: '#B8A0E8',
                                fontSize: '13px'
                            }}>
                                {lessons.length} Lesson Cards
                            </span>
                        </div>

                        {loading && (
                            <p className="aurora-loading">
                                Loading lesson cards...
                            </p>
                        )}

                        {!loading && error && !showForm && (
                            <p className="dashboard-error">
                                {error}
                            </p>
                        )}

                        {!loading && !error && lessons.length === 0 && (
                            <EmptyState />
                        )}

                        {!loading && lessons.length > 0 && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
                                gap: '18px'
                            }}>
                                {lessons.map(lesson => (
                                    <LessonCardItem
                                        key={lesson._id}
                                        lesson={lesson}
                                        onEdit={handleEdit}
                                        onToggleDone={handleToggleDone}
                                        doneLoading={
                                            updatingLessonId === lesson._id
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    )
}

export default LessonBoardPage
