
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import API from '../api/axios'
import Navbar from '../components/Navbar'
import {
    generateCompanyPlan,
    saveCompanyPlan,
    getSavedCompanyPlan
} from '../api/ai'
import AiLoading from '../components/AiLoading'
import AiError from '../components/AiError'
import PlanDayRow from '../components/PlanDayRow'

const CompanyPlanPage = () => {
    const [companies, setCompanies] = useState([])
    const [companyId, setCompanyId] = useState('')
    const [days, setDays] = useState([])
    const [loadingCompanies, setLoadingCompanies] = useState(true)
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [hasPlan, setHasPlan] = useState(false)

    useEffect(() => {
        const loadCompanies = async () => {
            try {
                const response = await API.get('/companies')
                setCompanies(response.data || [])
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load companies'
                )
            } finally {
                setLoadingCompanies(false)
            }
        }

        loadCompanies()
    }, [])

    const handleCompanyChange = (value) => {
        setCompanyId(value)
        setDays([])
        setHasPlan(false)
        setError('')
        setMessage('')
    }

    const handleGenerate = async () => {
        if (!companyId) {
            const errorMessage = 'Please select a company'
            setError(errorMessage)
            toast.error(errorMessage)
            return
        }

        setLoading(true)
        setError('')
        setMessage('')
        setDays([])
        setHasPlan(false)

        try {
            const response = await generateCompanyPlan({ companyId })

            setDays(response.data.days || [])
            setHasPlan(true)
            setMessage('Plan generated successfully. Please review it.')
            toast.success('Preparation plan generated successfully.')

        } catch (err) {
            const errorMessage =
                err.response?.data?.message ||
                'Unable to generate preparation plan'

            setError(errorMessage)
            toast.error(errorMessage)

        } finally {
            setLoading(false)
        }
    }

    const handleSavedPlan = async () => {
        if (!companyId) {
            setError('Please select a company')
            return
        }

        setLoading(true)
        setError('')
        setMessage('')

        try {
            const response = await getSavedCompanyPlan(companyId)

            if (!response.data.days || response.data.days.length === 0) {
                setDays([])
                setHasPlan(false)
                setMessage('No saved plan found for this company.')
            } else {
                setDays(response.data.days)
                setHasPlan(true)
                setMessage('Saved preparation plan loaded successfully.')
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load saved plan'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (day, field, value) => {
        setDays(previous =>
            previous.map(item =>
                item.day === day
                    ? { ...item, [field]: value }
                    : item
            )
        )
    }

    const handleCancel = () => {
        setDays([])
        setHasPlan(false)
        setError('')
        setMessage('Changes cancelled.')
    }

    const handleSave = async () => {
        if (!companyId || days.length === 0) {
            setError('Please generate a plan first')
            return
        }

        if (days.some(item =>
            !item.topic.trim() || !item.task.trim()
        )) {
            setError('Every day must have a topic and task')
            return
        }

        setSaving(true)
        setError('')
        setMessage('')

        try {
            const response = await saveCompanyPlan({
                companyId,
                days
            })

            setDays(response.data.aiPlan || days)
            setHasPlan(true)

            const successMessage =
                response.data.message ||
                'Company preparation plan saved successfully.'

            setMessage(successMessage)
            toast.success(successMessage)

        } catch (err) {
            const errorMessage =
                err.response?.data?.message ||
                'Unable to save preparation plan'

            setError(errorMessage)
            toast.error(errorMessage)

        } finally {
            setSaving(false)
        }
    }

    const selectedCompany = companies.find(
        company => company._id === companyId
    )

    return (
        <>
            <Navbar />

            <style>
                {`
                    .company-plan-page {
                        width: 100%;
                        max-width: 1000px;
                        min-width: 0;
                        margin: 0 auto;
                        padding: 30px;
                        color: #f8fafc;
                        overflow-wrap: break-word;
                    }

                    .company-plan-page * {
                        box-sizing: border-box;
                    }

                    .company-plan-page select {
                        width: 100%;
                        max-width: 100%;
                        min-width: 0;
                    }

                    .company-plan-page input,
                    .company-plan-page textarea {
                        max-width: 100%;
                        min-width: 0;
                    }

                    .company-plan-actions {
                        display: flex;
                        gap: 10px;
                        flex-wrap: wrap;
                    }

                    .company-plan-actions button {
                        min-height: 44px;
                    }

                    @media (max-width: 900px) {
                        .company-plan-page {
                            max-width: 100%;
                            padding: 90px 24px 35px;
                        }
                    }

                    @media (max-width: 600px) {
                        .company-plan-page {
                            padding: 84px 16px 28px;
                        }

                        .company-plan-page h1 {
                            font-size: 23px !important;
                            line-height: 1.4;
                        }

                        .company-plan-page h2 {
                            font-size: 18px !important;
                        }

                        .company-plan-page p {
                            line-height: 1.6;
                        }

                        .company-plan-page select {
                            font-size: 14px;
                            padding: 12px;
                        }

                        .company-plan-actions {
                            flex-direction: column;
                            width: 100%;
                        }

                        .company-plan-actions button {
                            width: 100%;
                            min-height: 46px;
                        }

                        .company-plan-page input,
                        .company-plan-page textarea {
                            width: 100%;
                        }
                    }
                `}
            </style>

            <div className="company-plan-page">

                <div style={{ marginBottom: '25px' }}>
                    <h1 style={{
                        fontSize: '26px',
                        margin: '0 0 8px',
                        color: '#e9d5ff'
                    }}>
                        Company Preparation Plan
                    </h1>

                    <p style={{
                        color: '#a1a1aa',
                        margin: 0,
                        fontSize: '14px'
                    }}>
                        Get a day-by-day preparation plan for your upcoming company interview.
                    </p>
                </div>

                <div style={{
                    padding: '22px',
                    borderRadius: '14px',
                    background: 'rgba(196,181,253,0.07)',
                    border: '1px solid rgba(196,181,253,0.18)',
                    marginBottom: '22px'
                }}>
                    <label style={{
                        display: 'block',
                        color: '#c4b5fd',
                        fontSize: '14px',
                        marginBottom: '9px'
                    }}>
                        Select Company
                    </label>

                    <select
                        value={companyId}
                        onChange={(e) => handleCompanyChange(e.target.value)}
                        disabled={loadingCompanies}
                        style={{
                            padding: '12px',
                            borderRadius: '8px',
                            background: '#211b35',
                            color: '#fff',
                            border: '1px solid rgba(196,181,253,0.3)',
                            marginBottom: '16px'
                        }}
                    >
                        <option value="">
                            {loadingCompanies ? 'Loading companies...' : 'Choose a company'}
                        </option>

                        {companies.map(company => (
                            <option key={company._id} value={company._id}>
                                {company.name} - {company.role}
                            </option>
                        ))}
                    </select>

                    {selectedCompany && (
                        <div style={{
                            color: '#cbd5e1',
                            fontSize: '13px',
                            marginBottom: '16px'
                        }}>
                            <p>Role: {selectedCompany.role}</p>

                            <p>
                                Company date: {selectedCompany.applyBy
                                    ? new Date(selectedCompany.applyBy).toLocaleDateString()
                                    : 'Not added'}
                            </p>
                        </div>
                    )}

                    <div className="company-plan-actions">
                        <button
                            type="button"
                            onClick={handleGenerate}
                            disabled={!companyId || loading || saving}
                            style={{
                                padding: '11px 18px',
                                borderRadius: '8px',
                                border: 'none',
                                background: '#a78bfa',
                                color: '#1e1b2e',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}
                        >
                            Generate Plan
                        </button>

                        <button
                            type="button"
                            onClick={handleSavedPlan}
                            disabled={!companyId || loading || saving}
                            style={{
                                padding: '11px 18px',
                                borderRadius: '8px',
                                border: '1px solid #a78bfa',
                                background: 'transparent',
                                color: '#c4b5fd',
                                cursor: 'pointer'
                            }}
                        >
                            Load Saved Plan
                        </button>
                    </div>
                </div>

                {loading && <AiLoading />}

                {error && (
                    <AiError message={error} />
                )}

                {message && !error && (
                    <p style={{
                        color: '#a7f3d0',
                        fontSize: '14px',
                        marginBottom: '16px'
                    }}>
                        {message}
                    </p>
                )}

                {hasPlan && (
                    <div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '10px',
                            marginBottom: '16px'
                        }}>
                            <h2 style={{
                                color: '#e9d5ff',
                                fontSize: '19px',
                                margin: 0
                            }}>
                                Your Daily Plan ({days.length} Days)
                            </h2>

                            <span style={{
                                color: '#fbbfca',
                                fontSize: '12px'
                            }}>
                                Made by AI, please check
                            </span>
                        </div>

                        {days.map(item => (
                            <PlanDayRow
                                key={item.day}
                                item={item}
                                onChange={handleChange}
                            />
                        ))}

                        <div className="company-plan-actions" style={{
                            marginTop: '20px'
                        }}>
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving || loading}
                                style={{
                                    padding: '11px 20px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: '#a78bfa',
                                    color: '#1e1b2e',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                {saving ? 'Saving...' : 'Approve & Save Plan'}
                            </button>

                            <button
                                type="button"
                                onClick={handleCancel}
                                disabled={saving}
                                style={{
                                    padding: '11px 20px',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(251,113,133,0.5)',
                                    background: 'transparent',
                                    color: '#fda4af',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default CompanyPlanPage
