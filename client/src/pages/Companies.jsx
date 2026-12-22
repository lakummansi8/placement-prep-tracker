
import { useEffect, useState } from 'react'
import API from '../api/axios'
import Navbar from '../components/Navbar'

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
            } else {
                await API.post('/companies', data)
            }

            resetForm()
            await fetchCompanies()
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save company.')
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

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this company?')) return

        try {
            await API.delete(`/companies/${id}`)
            await fetchCompanies()
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete company.')
        }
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
                                {companies.map(company => {
                                    const status = statusOptions.find(
                                        option => option.value === company.status
                                    )

                                    return (
                                        <article
                                            key={company._id}
                                            style={{
                                                padding: '19px',
                                                borderRadius: '14px',
                                                border: '1px solid rgba(184,160,232,0.19)',
                                                background: 'rgba(184,160,232,0.045)',
                                                minWidth: 0
                                            }}
                                        >
                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'flex-start',
                                                gap: '10px',
                                                marginBottom: '15px'
                                            }}>
                                                <div style={{ minWidth: 0 }}>
                                                    <h3 style={{
                                                        color: '#F0EAF7',
                                                        fontSize: '17px',
                                                        margin: '0 0 5px',
                                                        overflowWrap: 'anywhere'
                                                    }}>
                                                        {company.name}
                                                    </h3>
                                                    <p style={{
                                                        color: '#BDB0D0',
                                                        fontSize: '13px',
                                                        margin: 0
                                                    }}>
                                                        {company.role}
                                                    </p>
                                                </div>

                                                <span style={{
                                                    flexShrink: 0,
                                                    padding: '5px 9px',
                                                    borderRadius: '20px',
                                                    background: 'rgba(184,160,232,0.13)',
                                                    border: '1px solid rgba(184,160,232,0.22)',
                                                    color: '#D8C8F2',
                                                    fontSize: '11px',
                                                    fontWeight: '600'
                                                }}>
                                                    {status?.label || company.status}
                                                </span>
                                            </div>

                                            <div style={{
                                                borderTop: '1px solid rgba(184,160,232,0.13)',
                                                paddingTop: '12px',
                                                color: '#BDB0D0',
                                                fontSize: '12px',
                                                lineHeight: 1.9
                                            }}>
                                                <p style={{ margin: 0 }}>
                                                    <span style={{ color: '#D5A5CB' }}>Rounds:</span>{' '}
                                                    {company.rounds?.join(', ') || 'Not specified'}
                                                </p>
                                                <p style={{ margin: 0 }}>
                                                    <span style={{ color: '#D5A5CB' }}>Deadline:</span>{' '}
                                                    {company.applyBy
                                                        ? new Date(company.applyBy).toLocaleDateString()
                                                        : 'Not specified'}
                                                </p>
                                            </div>

                                            <div style={{
                                                display: 'flex',
                                                justifyContent: 'flex-end',
                                                gap: '8px',
                                                marginTop: '16px'
                                            }}>
                                                <button
                                                    onClick={() => handleEdit(company)}
                                                    style={{
                                                        ...buttonStyle,
                                                        padding: '7px 12px',
                                                        border: '1px solid rgba(184,160,232,0.3)',
                                                        background: 'rgba(184,160,232,0.1)',
                                                        color: '#D8C8F2'
                                                    }}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(company._id)}
                                                    style={{
                                                        ...buttonStyle,
                                                        padding: '7px 12px',
                                                        border: '1px solid rgba(213,165,203,0.25)',
                                                        background: 'rgba(213,165,203,0.07)',
                                                        color: '#DDAFCB'
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </article>
                                    )
                                })}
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
