
const DeadlineList = ({ companies = [] }) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const upcoming = companies
        .filter(company => {
            if (!company.applyBy) return false

            const deadline = new Date(company.applyBy)
            deadline.setHours(0, 0, 0, 0)

            return (
                deadline >= today &&
                !['selected', 'rejected'].includes(company.status)
            )
        })
        .sort((a, b) =>
            new Date(a.applyBy) - new Date(b.applyBy)
        )
        .slice(0, 5)

    return (
        <div className="aurora-panel">
            <div className="panel-heading">
                <div>
                    <span className="panel-eyebrow">WHAT'S NEXT</span>
                    <h3>Company Deadlines</h3>
                </div>

                <span className="deadline-count">
                    {upcoming.length} upcoming
                </span>
            </div>

            {upcoming.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">▣</div>
                    <p>No upcoming deadlines</p>
                    <span>Your upcoming company deadlines will appear here.</span>
                </div>
            ) : (
                <div className="deadline-list">
                    {upcoming.map((company, index) => (
                        <div
                            className="deadline-item"
                            key={company._id || company.id || index}
                        >
                            <div className="company-initial">
                                {(company.name || 'C').charAt(0).toUpperCase()}
                            </div>

                            <div className="deadline-info">
                                <h4>{company.name}</h4>
                                <p>{company.role || 'Placement opportunity'}</p>
                            </div>

                            <div className="deadline-date">
                                <strong>
                                    {new Date(company.applyBy).toLocaleDateString(
                                        'en-IN',
                                        {
                                            day: '2-digit',
                                            month: 'short'
                                        }
                                    )}
                                </strong>
                                <span>{company.status || 'Preparing'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default DeadlineList
    