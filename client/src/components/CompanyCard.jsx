
import { Link } from 'react-router-dom'

const statusOptions = [
    { label: 'Not Applied', value: 'preparing' },
    { label: 'Applied', value: 'applied' },
    { label: 'In Progress', value: 'interview' },
    { label: 'Selected', value: 'selected' },
    { label: 'Rejected', value: 'rejected' }
]

const getCountdown = (applyBy) => {
    if (!applyBy) {
        return {
            label: 'No deadline specified',
            color: '#BDB0D0'
        }
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const deadline = new Date(`${String(applyBy).split('T')[0]}T00:00:00`)

    if (Number.isNaN(deadline.getTime())) {
        return {
            label: 'Invalid deadline',
            color: '#BDB0D0'
        }
    }

    const difference = deadline.getTime() - today.getTime()
    const daysLeft = Math.round(
        difference / (1000 * 60 * 60 * 24)
    )

    if (daysLeft < 0) {
        const days = Math.abs(daysLeft)

        return {
            label: `${days} ${days === 1 ? 'day' : 'days'} overdue`,
            color: '#F28B9D'
        }
    }

    if (daysLeft === 0) {
        return {
            label: 'Apply today!',
            color: '#F4C66A'
        }
    }

    if (daysLeft <= 7) {
        return {
            label: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`,
            color: '#F4C66A'
        }
    }

    return {
        label: `${daysLeft} days left`,
        color: '#91DDB9'
    }
}

const CompanyCard = ({ company, onEdit, onDelete }) => {
    const status = statusOptions.find(
        option => option.value === company.status
    )

    const countdown = getCountdown(company.applyBy)

    return (
        <article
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
                <div>
                    <h3 style={{
                        color: '#F0EAF7',
                        fontSize: '17px',
                        margin: '0 0 5px'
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
                    padding: '5px 9px',
                    borderRadius: '20px',
                    background: 'rgba(184,160,232,0.13)',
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
                        ? new Date(`${String(company.applyBy).split('T')[0]}T00:00:00`).toLocaleDateString()
                        : 'Not specified'}
                </p>

                <p style={{ margin: 0 }}>
                    <span style={{ color: '#D5A5CB' }}>Required Topics:</span>{' '}
                    {company.topics?.length || 0}
                </p>
            </div>

            <div style={{
                marginTop: '15px',
                padding: '12px',
                borderRadius: '10px',
                background: 'rgba(184,160,232,0.07)',
                border: `1px solid ${countdown.color}45`
            }}>
                <p style={{
                    margin: 0,
                    fontSize: '11px',
                    color: '#BDB0D0'
                }}>
                    APPLICATION COUNTDOWN
                </p>

                <strong style={{
                    display: 'block',
                    marginTop: '4px',
                    color: countdown.color,
                    fontSize: '16px'
                }}>
                    {countdown.label}
                </strong>
            </div>

            <Link
                to={`/companies/${company._id}/readiness`}
                style={{
                    display: 'block',
                    textAlign: 'center',
                    textDecoration: 'none',
                    marginTop: '15px',
                    padding: '10px 12px',
                    borderRadius: '9px',
                    border: '1px solid rgba(184,160,232,0.35)',
                    background: 'rgba(184,160,232,0.12)',
                    color: '#D8C8F2',
                    fontSize: '13px',
                    fontWeight: '700'
                }}
            >
                 View Readiness
            </Link>

            <Link
                to={`/companies/${company._id}/mock-interview`}
                style={{
                    display: 'block',
                    textAlign: 'center',
                    textDecoration: 'none',
                    marginTop: '9px',
                    padding: '10px 12px',
                    borderRadius: '9px',
                    border: '1px solid rgba(168,216,203,0.3)',
                    background: 'rgba(168,216,203,0.09)',
                    color: '#A8D8CB',
                    fontSize: '13px',
                    fontWeight: '700'
                }}
            >
                Mock Interview
            </Link>

            <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '12px'
            }}>
                <button
                    onClick={() => onEdit(company)}
                    style={{
                        borderRadius: '9px',
                        padding: '7px 12px',
                        border: '1px solid rgba(184,160,232,0.3)',
                        background: 'rgba(184,160,232,0.1)',
                        color: '#D8C8F2',
                        cursor: 'pointer'
                    }}
                >
                    Edit
                </button>

                <button
                    onClick={() => onDelete(company._id)}
                    style={{
                        borderRadius: '9px',
                        padding: '7px 12px',
                        border: '1px solid rgba(213,165,203,0.25)',
                        background: 'rgba(213,165,203,0.07)',
                        color: '#DDAFCB',
                        cursor: 'pointer'
                    }}
                >
                    Delete
                </button>
            </div>
        </article>
    )
}

export default CompanyCard
