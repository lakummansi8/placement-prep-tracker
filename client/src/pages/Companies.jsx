
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import CompanyCard from '../components/CompanyCard'

const initialForm = {
    name: '',
    role: '',
    rounds: '',
    applyBy: '',
    status: 'preparing'
}

const statusOptions = [
    { label: 'Not Applied', value: 'preparing' },
    { label: 'Applied', value: 'applied' },
    { label: 'In Progress', value: 'interview' },
    { label: 'Selected', value: 'selected' },
    { label: 'Rejected', value: 'rejected' }
]

function Companies() {
    const [companies, setCompanies] = useState([])
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [formData, setFormData] = useState(initialForm)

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

    useEffect(() => {
        fetchCompanies()
    }, [])

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const resetForm = () => {
        setFormData(initialForm)
        setEditingId(null)
        setShowForm(false)
        setError('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        setError('')

        try {
            const data = {
                ...formData,
                rounds: formData.rounds
                    .split(',')
                    .map(round => round.trim())
                    .filter(Boolean)
            }

            if (editingId) {
                await API.put(`/companies/${editingId}`, data)
                toast.success('Company updated successfully!')
            } else {
                await API.post('/companies', data)
                toast.success('Company added successfully!')
            }

            resetForm()
            await fetchCompanies()
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to save company.'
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
            status: company.status || 'preparing'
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
                                    setFormData(initialForm)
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
                                        {saving ? 'Saving...' : editingId ? 'Update Company' : 'Save Company'}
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
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                                gap: '16px'
                            }}>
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
