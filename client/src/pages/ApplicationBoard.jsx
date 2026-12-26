import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import RoundTimeline from '../components/RoundTimeline'

const initialForm = {
    companyId: '',
    status: 'in progress',
    rounds: []
}

function ApplicationBoard() {
    const [applications, setApplications] = useState([])
    const [companies, setCompanies] = useState([])
    const [formData, setFormData] = useState(initialForm)

    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const fetchData = async () => {
        try {
            setLoading(true)
            setError('')

            const [applicationResponse, companyResponse] = await Promise.all([
                API.get('/applications'),
                API.get('/companies')
            ])

            setApplications(applicationResponse.data.applications || [])
            setCompanies(Array.isArray(companyResponse.data)
                ? companyResponse.data
                : [])

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load applications.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const resetForm = () => {
        setFormData(initialForm)
        setEditingId(null)
        setShowForm(false)
        setError('')
    }

    const addRound = () => {
        setFormData({
            ...formData,
            rounds: [
                ...formData.rounds,
                {
                    name: '',
                    date: '',
                    result: 'pending'
                }
            ]
        })
    }

    const updateRound = (index, field, value) => {
        const updatedRounds = [...formData.rounds]

        updatedRounds[index] = {
            ...updatedRounds[index],
            [field]: value
        }

        setFormData({
            ...formData,
            rounds: updatedRounds
        })
    }

    const removeRound = (index) => {
        setFormData({
            ...formData,
            rounds: formData.rounds.filter((_, i) => i !== index)
        })
    }

    const handleEdit = (application) => {
        if (application.status?.toLowerCase() === 'rejected') {
            toast.error('Cannot edit a rejected application.')
            return
        }

        setFormData({
            companyId: application.companyId?._id || '',
            status: application.status,
            rounds: application.rounds.map(round => ({
                name: round.name,
                date: round.date
                    ? new Date(round.date).toISOString().split('T')[0]
                    : '',
                result: round.result
            }))
        })

        setEditingId(application._id)
        setShowForm(true)

        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!formData.companyId) {
            toast.error('Please select a company.')
            return
        }

        if (formData.rounds.some(round => !round.name.trim() || !round.date)) {
            toast.error('Please complete all round details.')
            return
        }

        try {
            setSaving(true)
            setError('')

            const data = {
                companyId: formData.companyId,
                status: formData.status,
                rounds: formData.rounds
            }

            if (editingId) {
                await API.put('/applications', {
                    id: editingId,
                    ...data
                })

                toast.success('Application updated successfully!')
            } else {
                await API.post('/applications', data)
                toast.success('Application added successfully!')
            }

            resetForm()
            await fetchData()

        } catch (err) {
            const message =
                err.response?.data?.message ||
                'Failed to save application.'

            setError(message)
            toast.error(message)

        } finally {
            setSaving(false)
        }
    }

    const statusColor = (status) => {
        if (status === 'selected') return '#A8D8CB'
        if (status === 'rejected') return '#F28B9D'
        return '#B8C9F0'
    }

    const inputStyle = {
        width: '100%',
        padding: '11px 13px',
        borderRadius: '9px',
        border: '1px solid rgba(184,160,232,0.25)',
        background: 'rgba(255,255,255,0.045)',
        color: '#F0EAF7',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box',
        colorScheme: 'dark'
    }

    const labelStyle = {
        display: 'block',
        marginBottom: '8px',
        color: '#D5C9E8',
        fontSize: '13px',
        fontWeight: '600'
    }

    const buttonStyle = {
        padding: '10px 17px',
        borderRadius: '9px',
        border: 'none',
        background: 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
        color: '#211B32',
        fontWeight: '700',
        fontSize: '13px',
        cursor: 'pointer'
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div style={{ width: '100%', maxWidth: '1500px', margin: '0 auto' }}>

                    <div style={{ marginBottom: '30px' }}>
                        <p className="dashboard-eyebrow">
                            CAREER TRACKER
                        </p>

                        <h1 style={{
                            color: '#F4EFFB',
                            fontSize: '32px',
                            margin: '9px 0',
                            letterSpacing: '-0.8px'
                        }}>
                            Applications & Rounds
                        </h1>

                        <p style={{ color: '#B8ADC9', fontSize: '14px' }}>
                            Track your company applications and interview progress.
                        </p>
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        marginBottom: '22px'
                    }}>
                        <button
                            style={buttonStyle}
                            onClick={() => {
                                setFormData(initialForm)
                                setEditingId(null)
                                setShowForm(!showForm)
                                setError('')
                            }}
                        >
                            {showForm ? '✕ Close' : '+ Add Application'}
                        </button>
                    </div>

                    {showForm && (
                        <section className="aurora-panel" style={{
                            padding: '25px',
                            marginBottom: '25px'
                        }}>
                            <button
                                type="button"
                                onClick={resetForm}
                                style={{
                                    ...buttonStyle,
                                    background: 'rgba(184,160,232,0.12)',
                                    border: '1px solid rgba(184,160,232,0.3)',
                                    color: '#D8C8F2',
                                    marginBottom: '20px'
                                }}
                            >
                                ← Back to Applications
                            </button>

                            <p className="dashboard-eyebrow">
                                APPLICATION DETAILS
                            </p>

                            <h2 style={{ color: '#F0EAF7', marginBottom: '22px' }}>
                                {editingId ? 'Update Application' : 'New Application'}
                            </h2>

                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={labelStyle}>Select Company</label>

                                    <select
                                        style={inputStyle}
                                        value={formData.companyId}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            companyId: e.target.value
                                        })}
                                        required
                                    >
                                        <option value="">Choose a company</option>

                                        {companies.map(company => (
                                            <option key={company._id} value={company._id}>
                                                {company.name} — {company.role}
                                            </option>
                                        ))}
                                    </select>

                                    {companies.length === 0 && (
                                        <p style={{
                                            color: '#D5A5CB',
                                            fontSize: '12px'
                                        }}>
                                            Add a company first from the Companies page.
                                        </p>
                                    )}
                                </div>

                                <div style={{ marginBottom: '22px' }}>
                                    <label style={labelStyle}>Overall Application Status</label>

                                    <select
                                        style={inputStyle}
                                        value={formData.status}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            status: e.target.value
                                        })}
                                    >
                                        <option value="in progress">In Progress</option>
                                        <option value="selected">Selected</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>

                                <div style={{
                                    padding: '18px',
                                    borderRadius: '12px',
                                    background: 'rgba(184,160,232,0.06)',
                                    border: '1px solid rgba(184,160,232,0.17)'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: '12px',
                                        flexWrap: 'wrap',
                                        marginBottom: '18px'
                                    }}>
                                        <h3 style={{
                                            color: '#F0EAF7',
                                            margin: 0,
                                            fontSize: '16px'
                                        }}>
                                            Recruitment Rounds
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={addRound}
                                            style={{
                                                ...buttonStyle,
                                                background: 'rgba(184,160,232,0.15)',
                                                border: '1px solid rgba(184,160,232,0.3)',
                                                color: '#D8C8F2'
                                            }}
                                        >
                                            + Add Round
                                        </button>
                                    </div>

                                    {formData.rounds.length === 0 && (
                                        <p style={{
                                            color: '#A99CB8',
                                            fontSize: '13px'
                                        }}>
                                            No rounds added yet. Add your first recruitment round.
                                        </p>
                                    )}

                                    {formData.rounds.map((round, index) => (
                                        <div key={index} style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                            gap: '12px',
                                            alignItems: 'end',
                                            marginBottom: '15px'
                                        }}>
                                            <div>
                                                <label style={labelStyle}>Round Name</label>
                                                <input
                                                    style={inputStyle}
                                                    placeholder="e.g. Technical"
                                                    value={round.name}
                                                    onChange={(e) => updateRound(
                                                        index,
                                                        'name',
                                                        e.target.value
                                                    )}
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label style={labelStyle}>Round Date</label>
                                                <input
                                                    type="date"
                                                    style={inputStyle}
                                                    value={round.date}
                                                    onChange={(e) => updateRound(
                                                        index,
                                                        'date',
                                                        e.target.value
                                                    )}
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label style={labelStyle}>Result</label>
                                                <select
                                                    style={inputStyle}
                                                    value={round.result}
                                                    onChange={(e) => updateRound(
                                                        index,
                                                        'result',
                                                        e.target.value
                                                    )}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="passed">Passed</option>
                                                    <option value="failed">Failed</option>
                                                </select>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeRound(index)}
                                                style={{
                                                    ...buttonStyle,
                                                    background: 'rgba(242,139,157,0.12)',
                                                    border: '1px solid rgba(242,139,157,0.25)',
                                                    color: '#F28B9D'
                                                }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {error && (
                                    <p className="dashboard-error" style={{ marginTop: '15px' }}>
                                        {error}
                                    </p>
                                )}

                                <div style={{
                                    display: 'flex',
                                    gap: '10px',
                                    marginTop: '22px'
                                }}>
                                    <button
                                        type="submit"
                                        disabled={saving || companies.length === 0}
                                        style={buttonStyle}
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingId
                                                ? 'Update Application'
                                                : 'Save Application'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        style={{
                                            ...buttonStyle,
                                            background: 'transparent',
                                            color: '#D5C9E8',
                                            border: '1px solid rgba(184,160,232,0.3)'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}

                    <section className="aurora-panel" style={{ padding: '25px' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '22px'
                        }}>
                            <h2 style={{ color: '#F0EAF7', margin: 0 }}>
                                Your Applications
                            </h2>

                            <span style={{
                                color: '#B8A0E8',
                                fontSize: '13px'
                            }}>
                                {applications.length} Applications
                            </span>
                        </div>

                        {loading && (
                            <div className="empty-state">
                                <div className="loading-spinner"></div>
                                <p>Loading applications...</p>
                            </div>
                        )}

                        {!loading && error && (
                            <div className="dashboard-error">
                                {error}
                                <button onClick={fetchData}>Retry</button>
                            </div>
                        )}

                        {!loading && !error && applications.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-icon">▤</div>
                                <p>No applications yet</p>
                                <span>Add an application to track your recruitment progress.</span>
                            </div>
                        )}

                        {!loading && !error && applications.length > 0 && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                                gap: '20px'
                            }}>
                                {applications.map(application => (
                                    <div key={application._id} style={{
                                        padding: '20px',
                                        borderRadius: '14px',
                                        background: 'rgba(255,255,255,0.035)',
                                        border: '1px solid rgba(184,160,232,0.17)',
                                        minWidth: 0
                                    }}>
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            gap: '12px'
                                        }}>
                                            <div>
                                                <h3 style={{
                                                    color: '#F0EAF7',
                                                    margin: '0 0 6px',
                                                    fontSize: '18px'
                                                }}>
                                                    {application.companyId?.name || 'Company'}
                                                </h3>

                                                <p style={{
                                                    color: '#AFA2C0',
                                                    margin: 0,
                                                    fontSize: '13px'
                                                }}>
                                                    {application.companyId?.role || ''}
                                                </p>
                                            </div>

                                            <span style={{
                                                color: statusColor(application.status),
                                                background: `${statusColor(application.status)}18`,
                                                padding: '6px 9px',
                                                borderRadius: '7px',
                                                fontSize: '11px',
                                                fontWeight: '700',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {application.status}
                                            </span>
                                        </div>

                                        <RoundTimeline application={application} />

                                        <button
                                            onClick={() => handleEdit(application)}
                                            style={{
                                                ...buttonStyle,
                                                width: '100%',
                                                marginTop: '15px'
                                            }}
                                        >
                                            Edit Application
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    )
}

export default ApplicationBoard