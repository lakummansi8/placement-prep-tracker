import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import CompanyCard from '../components/CompanyCard'
import ReadinessGauge from '../components/ReadinessGauge'
import WeakTopicList from '../components/WeakTopicList'
import ContinueDraftBanner from '../components/ContinueDraftBanner'
import DraftSavedLabel from '../components/DraftSavedLabel'

const initialForm = {
    name: '',
    role: '',
    rounds: '',
    applyBy: '',
    status: 'preparing',
    resumeId: '',
    topics: [{ name: '', weight: 3 }]
}

const statusOptions = [
    { label: 'Not Applied', value: 'preparing' },
    { label: 'Applied', value: 'applied' },
    { label: 'In Progress', value: 'interview' },
    { label: 'Selected', value: 'selected' },
    { label: 'Rejected', value: 'rejected' }
]

function Companies() {
    const { companyId } = useParams()

    const [companies, setCompanies] = useState([])
    const [resumes, setResumes] = useState([])
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [formData, setFormData] = useState(initialForm)

    // Draft states
    const [draftData, setDraftData] = useState(null)
    const [showDraftBanner, setShowDraftBanner] = useState(false)
    const [draftChecked, setDraftChecked] = useState(false)
    const [draftStatus, setDraftStatus] = useState('')

    const [readiness, setReadiness] = useState(null)
    const [readinessLoading, setReadinessLoading] = useState(false)
    const [readinessError, setReadinessError] = useState('')

    const fetchCompanies = async () => {
        try {
            setLoading(true)
            const response = await API.get('/companies')
            setCompanies(Array.isArray(response.data) ? response.data : [])
            setError('')
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load companies.')
        } finally {
            setLoading(false)
        }
    }

    const fetchResumes = async () => {
        try {
            const response = await API.get('/resumes')
            setResumes(Array.isArray(response.data) ? response.data : [])
        } catch (err) {
            toast.error(
                err.response?.data?.message || 'Failed to load resume versions.'
            )
        }
    }

    const fetchReadiness = async () => {
        try {
            setReadinessLoading(true)
            setReadinessError('')

            const response = await API.get(`/companies/${companyId}/readiness`)
            setReadiness(response.data)
        } catch (err) {
            setReadinessError(
                err.response?.data?.message || 'Failed to load company readiness.'
            )
        } finally {
            setReadinessLoading(false)
        }
    }

    useEffect(() => {
        if (companyId) {
            fetchReadiness()
        } else {
            fetchCompanies()
            fetchResumes()
        }
    }, [companyId])

    // Load saved Add Company draft
    useEffect(() => {
        if (companyId) return

        const loadDraft = async () => {
            try {
                const response = await API.get('/drafts/add-company')

                if (response.data.draft) {
                    setDraftData(response.data.draft.data)
                    setShowDraftBanner(true)
                }
            } catch (err) {
                console.error('Failed to load company draft:', err)
            } finally {
                setDraftChecked(true)
            }
        }

        loadDraft()
    }, [companyId])

    // Automatically save the company form draft
    useEffect(() => {
        if (
            !draftChecked ||
            companyId ||
            !showForm ||
            editingId ||
            showDraftBanner ||
            saving
        ) {
            return
        }

        const hasData = Boolean(
            formData.name.trim() ||
            formData.role.trim() ||
            formData.rounds.trim() ||
            formData.applyBy ||
            formData.resumeId ||
            formData.topics.some(topic => topic.name.trim())
        )

        if (!hasData) return

        setDraftStatus('saving')

        const timer = setTimeout(async () => {
            try {
                await API.put('/drafts/add-company', {
                    data: formData
                })

                setDraftStatus('saved')
            } catch (err) {
                console.error('Failed to save company draft:', err)
                setDraftStatus('error')
            }
        }, 1000)

        return () => clearTimeout(timer)
    }, [
        formData,
        draftChecked,
        companyId,
        showForm,
        editingId,
        showDraftBanner,
        saving
    ])

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleTopicChange = (index, field, value) => {
        const updatedTopics = [...formData.topics]

        updatedTopics[index] = {
            ...updatedTopics[index],
            [field]: value
        }

        setFormData({
            ...formData,
            topics: updatedTopics
        })
    }

    const addTopic = () => {
        setFormData({
            ...formData,
            topics: [...formData.topics, { name: '', weight: 3 }]
        })
    }

    const removeTopic = (index) => {
        setFormData({
            ...formData,
            topics: formData.topics.filter((_, i) => i !== index)
        })
    }

    const resetForm = () => {
        setFormData({
            ...initialForm,
            topics: [{ name: '', weight: 3 }]
        })
        setEditingId(null)
        setShowForm(false)
        setError('')
    }

    // Continue saved draft
    const handleContinueDraft = () => {
        if (!draftData) return

        setFormData({
            ...initialForm,
            ...draftData,
            topics: Array.isArray(draftData.topics) && draftData.topics.length
                ? draftData.topics
                : [{ name: '', weight: 3 }]
        })

        setEditingId(null)
        setShowForm(true)
        setShowDraftBanner(false)
        setDraftStatus('')
        setError('')

        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    // Discard saved draft
    const handleDiscardDraft = async () => {
        try {
            await API.delete('/drafts/add-company')

            setDraftData(null)
            setShowDraftBanner(false)
            setDraftStatus('')

            toast.success('Draft discarded.')
        } catch (err) {
            toast.error(
                err.response?.data?.message || 'Failed to discard draft.'
            )
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        setError('')

        try {
            const data = {
                ...formData,
                resumeId: formData.resumeId || null,
                rounds: formData.rounds
                    .split(',')
                    .map(round => round.trim())
                    .filter(Boolean),
                topics: formData.topics
                    .filter(topic => topic.name.trim())
                    .map(topic => ({
                        name: topic.name.trim(),
                        weight: Number(topic.weight)
                    }))
            }

            if (editingId) {
                await API.put(`/companies/${editingId}`, data)
                toast.success('Company updated successfully!')
            } else {
                await API.post('/companies', data)
                toast.success('Company added successfully!')
            }

            // Delete draft after successfully adding a new company
            if (!editingId) {
                try {
                    await API.delete('/drafts/add-company')
                } catch (draftError) {
                    console.error(
                        'Failed to delete submitted draft:',
                        draftError
                    )
                }

                setDraftData(null)
                setShowDraftBanner(false)
                setDraftStatus('')
            }

            resetForm()
            await fetchCompanies()

        } catch (err) {
            const message =
                err.response?.data?.message || 'Failed to save company.'

            setError(message)
            toast.error(message)

        } finally {
            setSaving(false)
        }
    }

    const handleEdit = (company) => {
        setFormData({
            name: company.name || '',
            role: company.role || '',
            rounds: company.rounds?.join(', ') || '',
            applyBy: company.applyBy ? company.applyBy.split('T')[0] : '',
            status: company.status || 'preparing',
            resumeId: company.resumeId?._id || company.resumeId || '',
            topics: company.topics?.length
                ? company.topics.map(topic => ({
                    name: topic.name || '',
                    weight: topic.weight || 3
                }))
                : [{ name: '', weight: 3 }]
        })

        setEditingId(company._id)
        setShowForm(true)
        setError('')
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleDelete = (id) => {
        toast.custom((t) => (
            <div
                style={{
                    width: '320px',
                    padding: '18px',
                    background: '#30283F',
                    border: '1px solid rgba(213,165,203,0.35)',
                    borderRadius: '14px',
                    boxShadow: '0 12px 35px rgba(0,0,0,0.35)',
                    color: '#F0EAF7'
                }}
            >
                <h3 style={{
                    margin: '0 0 8px',
                    fontSize: '16px',
                    color: '#F0EAF7'
                }}>
                    Delete company?
                </h3>

                <p style={{
                    margin: '0 0 18px',
                    fontSize: '13px',
                    lineHeight: 1.5,
                    color: '#BDB0D0'
                }}>
                    Are you sure you want to delete this company? This action cannot be undone.
                </p>

                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '9px'
                }}>
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        style={{
                            padding: '8px 13px',
                            borderRadius: '8px',
                            border: '1px solid rgba(184,160,232,0.3)',
                            background: 'transparent',
                            color: '#D8C8F2',
                            cursor: 'pointer',
                            fontWeight: '600'
                        }}
                    >
                        Cancel
                    </button>

                    <button
                        onClick={async () => {
                            toast.dismiss(t.id)

                            try {
                                await API.delete(`/companies/${id}`)
                                toast.success('Company deleted successfully!')
                                await fetchCompanies()
                            } catch (err) {
                                toast.error(
                                    err.response?.data?.message ||
                                    'Failed to delete company.'
                                )
                            }
                        }}
                        style={{
                            padding: '8px 13px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#D5A5CB',
                            color: '#211B32',
                            cursor: 'pointer',
                            fontWeight: '700'
                        }}
                    >
                        Yes, Delete
                    </button>
                </div>
            </div>
        ), {
            duration: Infinity,
            position: 'top-center'
        })
    }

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

    if (companyId) {
        const score =
            readiness?.readinessScore ?? readiness?.score ?? 0

        const topics = readiness?.topics || []

        return (
            <div className="aurora-dashboard">
                <Navbar />

                <main className="dashboard-content">
                    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>

                        <Link
                            to="/companies"
                            style={{
                                display: 'inline-block',
                                color: '#B8A0E8',
                                textDecoration: 'none',
                                marginBottom: '25px',
                                fontSize: '14px',
                                fontWeight: '600'
                            }}
                        >
                            ← Back to Companies
                        </Link>

                        <div style={{ marginBottom: '30px' }}>
                            <p className="dashboard-eyebrow">
                                CAREER TRACKER
                            </p>

                            <h1 style={{
                                fontSize: '32px',
                                fontWeight: '700',
                                color: '#F0EAF7',
                                margin: '8px 0',
                                letterSpacing: '-0.8px'
                            }}>
                                Company Readiness
                            </h1>

                            <p style={{
                                color: '#BDB0D0',
                                fontSize: '14px'
                            }}>
                                Check your preparation against the company's required topics.
                            </p>
                        </div>

                        {readinessLoading && (
                            <p className="aurora-loading">
                                Calculating readiness...
                            </p>
                        )}

                        {readinessError && (
                            <p className="dashboard-error">
                                {readinessError}
                            </p>
                        )}

                        {!readinessLoading && readiness && (
                            <>
                                <ReadinessGauge score={score} />

                                <section
                                    className="aurora-panel"
                                    style={{
                                        padding: '25px',
                                        borderRadius: '16px',
                                        marginTop: '24px'
                                    }}
                                >
                                    <p className="dashboard-eyebrow">
                                        PREPARATION ANALYSIS
                                    </p>

                                    <h2 style={{
                                        color: '#F0EAF7',
                                        margin: '8px 0 20px'
                                    }}>
                                        Topic-wise Strength
                                    </h2>

                                    <WeakTopicList topics={topics} />
                                </section>
                            </>
                        )}
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div style={{ maxWidth: '1080px', margin: '0 auto' }}>

                    <div style={{ marginBottom: '30px' }}>
                        <p className="dashboard-eyebrow">CAREER TRACKER</p>

                        <h1 style={{
                            fontSize: '32px',
                            fontWeight: '700',
                            color: '#F0EAF7',
                            margin: '8px 0',
                            letterSpacing: '-0.8px'
                        }}>
                            Companies
                        </h1>

                        <p style={{
                            color: '#BDB0D0',
                            fontSize: '14px',
                            margin: 0
                        }}>
                            Keep track of your target companies and application deadlines.
                        </p>
                    </div>

                    {/* Continue Draft Banner */}
                    {showDraftBanner && (
                        <ContinueDraftBanner
                            onContinue={handleContinueDraft}
                            onDiscard={handleDiscardDraft}
                        />
                    )}

                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginBottom: '22px'
                    }}>
                        <button
                            onClick={() => {
                                if (showForm) {
                                    resetForm()
                                } else {
                                    setFormData({
                                        ...initialForm,
                                        topics: [{ name: '', weight: 3 }]
                                    })
                                    setEditingId(null)
                                    setError('')
                                    setShowForm(true)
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
                            {showForm ? '✕ Close' : '+ Add Company'}
                        </button>
                    </div>

                    {showForm && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '25px',
                                marginBottom: '24px',
                                border: '1px solid rgba(184,160,232,0.2)',
                                borderRadius: '16px'
                            }}
                        >
                            <p className="dashboard-eyebrow">COMPANY DETAILS</p>

                            <h2 style={{ marginBottom: '22px' }}>
                                {editingId ? 'Edit Company' : 'Add New Company'}
                            </h2>

                            <form onSubmit={handleSubmit}>

                                {!editingId && (
                                    <div style={{ marginBottom: '15px' }}>
                                        <DraftSavedLabel status={draftStatus} />
                                    </div>
                                )}

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                                    gap: '18px'
                                }}>
                                    <div>
                                        <label style={labelStyle}>Company Name</label>

                                        <input
                                            style={inputStyle}
                                            name="name"
                                            placeholder="Enter company name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Job Role</label>

                                        <input
                                            style={inputStyle}
                                            name="role"
                                            placeholder="e.g. Frontend Developer"
                                            value={formData.role}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Interview Rounds</label>

                                        <input
                                            style={inputStyle}
                                            name="rounds"
                                            placeholder="Aptitude, Technical, HR"
                                            value={formData.rounds}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div>
                                        <label style={labelStyle}>Application Deadline</label>

                                        <input
                                            style={{ ...inputStyle, colorScheme: 'dark' }}
                                            type="date"
                                            name="applyBy"
                                            value={formData.applyBy}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div>
                                        <label style={labelStyle}>
                                            Resume Version Used
                                        </label>

                                        <select
                                            style={{
                                                ...inputStyle,
                                                colorScheme: 'dark'
                                            }}
                                            name="resumeId"
                                            value={formData.resumeId}
                                            onChange={handleChange}
                                        >
                                            <option value="">
                                                No resume selected
                                            </option>

                                            {resumes.map(resume => (
                                                <option
                                                    key={resume._id}
                                                    value={resume._id}
                                                >
                                                    {resume.title} — {resume.version}
                                                </option>
                                            ))}
                                        </select>

                                        {resumes.length === 0 && (
                                            <p style={{
                                                color: '#BDB0D0',
                                                fontSize: '12px',
                                                marginTop: '7px'
                                            }}>
                                                Upload a resume first from the Resumes page.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div style={{
                                    marginTop: '25px',
                                    padding: '18px',
                                    borderRadius: '12px',
                                    background: 'rgba(184,160,232,0.06)',
                                    border: '1px solid rgba(184,160,232,0.17)'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        flexWrap: 'wrap',
                                        gap: '12px',
                                        marginBottom: '16px'
                                    }}>
                                        <div>
                                            <h3 style={{
                                                margin: '0 0 5px',
                                                color: '#F0EAF7',
                                                fontSize: '16px'
                                            }}>
                                                Required Topics
                                            </h3>

                                            <p style={{
                                                margin: 0,
                                                color: '#BDB0D0',
                                                fontSize: '12px'
                                            }}>
                                                Add the skills this company expects.
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={addTopic}
                                            style={{
                                                ...buttonStyle,
                                                border: '1px solid rgba(184,160,232,0.35)',
                                                background: 'rgba(184,160,232,0.12)',
                                                color: '#D8C8F2'
                                            }}
                                        >
                                            + Add Topic
                                        </button>
                                    </div>

                                    {formData.topics.map((topic, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                display: 'grid',
                                                gridTemplateColumns: 'minmax(0, 1fr) 120px auto',
                                                gap: '12px',
                                                alignItems: 'end',
                                                marginBottom: '12px'
                                            }}
                                        >
                                            <div>
                                                <label style={labelStyle}>
                                                    Topic Name
                                                </label>

                                                <input
                                                    style={inputStyle}
                                                    placeholder="e.g. JavaScript"
                                                    value={topic.name}
                                                    onChange={(e) => handleTopicChange(
                                                        index,
                                                        'name',
                                                        e.target.value
                                                    )}
                                                />
                                            </div>

                                            <div>
                                                <label style={labelStyle}>
                                                    Weight (1–5)
                                                </label>

                                                <select
                                                    style={{
                                                        ...inputStyle,
                                                        colorScheme: 'dark'
                                                    }}
                                                    value={topic.weight}
                                                    onChange={(e) => handleTopicChange(
                                                        index,
                                                        'weight',
                                                        e.target.value
                                                    )}
                                                >
                                                    {[1, 2, 3, 4, 5].map(weight => (
                                                        <option key={weight} value={weight}>
                                                            {weight}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeTopic(index)}
                                                disabled={formData.topics.length === 1}
                                                title="Remove topic"
                                                style={{
                                                    ...buttonStyle,
                                                    padding: '11px 13px',
                                                    border: '1px solid rgba(242,139,157,0.25)',
                                                    background: 'rgba(242,139,157,0.08)',
                                                    color: '#F28B9D',
                                                    opacity: formData.topics.length === 1 ? 0.4 : 1
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}

                                    <p style={{
                                        margin: '12px 0 0',
                                        color: '#A99CB8',
                                        fontSize: '11px'
                                    }}>
                                        Weight 5 = Very important. Weight 1 = Less important.
                                    </p>
                                </div>

                                <div style={{ marginTop: '22px' }}>
                                    <label style={labelStyle}>Application Status</label>

                                    <div style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '9px'
                                    }}>
                                        {statusOptions.map(option => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => setFormData({
                                                    ...formData,
                                                    status: option.value
                                                })}
                                                style={{
                                                    ...buttonStyle,
                                                    border: formData.status === option.value
                                                        ? '1px solid #B8A0E8'
                                                        : '1px solid rgba(184,160,232,0.25)',
                                                    background: formData.status === option.value
                                                        ? 'rgba(184,160,232,0.2)'
                                                        : 'rgba(255,255,255,0.04)',
                                                    color: formData.status === option.value
                                                        ? '#D8C8FF'
                                                        : '#C9BED8'
                                                }}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {error && (
                                    <p className="dashboard-error" style={{ marginTop: '15px' }}>
                                        {error}
                                    </p>
                                )}

                                <div style={{
                                    display: 'flex',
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
                                            color: '#211B32'
                                        }}
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingId
                                                ? 'Update Company'
                                                : 'Save Company'}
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

                    <section
                        className="aurora-panel"
                        style={{
                            padding: '25px',
                            borderRadius: '16px'
                        }}
                    >
                        <p className="dashboard-eyebrow">YOUR TARGET LIST</p>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '22px',
                            gap: '12px'
                        }}>
                            <h2 style={{ margin: 0 }}>All Companies</h2>

                            <span style={{
                                color: '#B8A0E8',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                {companies.length} Companies
                            </span>
                        </div>

                        {loading && (
                            <p className="aurora-loading">Loading companies...</p>
                        )}

                        {!loading && !error && companies.length === 0 && (
                            <div className="empty-state">
                                <h3>No companies added yet</h3>
                                <p>Add your first target company to get started.</p>
                            </div>
                        )}

                        {!loading && companies.length > 0 && (
                            <div className="companies-grid">
                                {companies.map(company => (
                                    <CompanyCard
                                        key={company._id}
                                        company={company}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        )}

                        {!loading && error && (
                            <p className="dashboard-error">{error}</p>
                        )}
                    </section>
                </div>
            </main>
        </div>
    )
}

export default Companies