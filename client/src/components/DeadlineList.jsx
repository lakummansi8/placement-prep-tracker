
const DeadlineList = ({ companies = [] }) => {
    const upcoming = companies
        .filter(company =>
            company.applyBy &&
            new Date(company.applyBy).getTime() >= new Date().setHours(0, 0, 0, 0) &&
            !['selected', 'rejected'].includes(company.status)
        )
        .sort((a, b) =>
            new Date(a.applyBy) - new Date(b.applyBy)
        )
        .slice(0, 5)

    return (
        <div style={{
            background: '#30283F',
            padding: '22px',
            borderRadius: '15px',
            border: '1px solid rgba(184,160,232,0.15)'
        }}>
            <h3 style={{
                color: '#E9E1F2',
                margin: '0 0 18px'
            }}>
                Upcoming Company Deadlines
            </h3>

            {upcoming.length === 0 ? (
                <p style={{
                    color: '#A99CB8',
                    fontSize: '13px'
                }}>
                    No upcoming company deadlines.
                </p>
            ) : (
                upcoming.map(company => (
                    <div
                        key={company._id || company.id || company.name}
                        style={{
                            padding: '13px 0',
                            borderBottom: '1px solid rgba(184,160,232,0.12)'
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'wrap'
                        }}>
                            <div>
                                <p style={{
                                    color: '#E9E1F2',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    margin: '0 0 5px'
                                }}>
                                    {company.name}
                                </p>

                                <p style={{
                                    color: '#A99CB8',
                                    fontSize: '12px',
                                    margin: 0
                                }}>
                                    {company.role || 'Placement opportunity'}
                                </p>
                            </div>

                            <span style={{
                                color: '#A8D8CB',
                                fontSize: '12px',
                                whiteSpace: 'nowrap'
                            }}>
                                {new Date(company.applyBy).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                ))
            )}
        </div>
    )
}

export default DeadlineList
