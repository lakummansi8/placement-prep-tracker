
function ResumeStatsTable({ stats = [] }) {
    return (
        <section
            className="aurora-panel"
            style={{
                padding: '25px',
                borderRadius: '16px',
                marginTop: '24px'
            }}
        >
            <p className="dashboard-eyebrow">RESUME PERFORMANCE</p>

            <h2 style={{
                color: '#F0EAF7',
                margin: '8px 0 20px',
                fontSize: '20px'
            }}>
                Resume Statistics
            </h2>

            {stats.length === 0 ? (
                <div className="empty-state">
                    <h3>No resume statistics yet</h3>
                    <p>
                        Upload resumes and link them to company applications
                        to see their performance.
                    </p>
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        minWidth: '600px',
                        textAlign: 'left'
                    }}>
                        <thead>
                            <tr style={{
                                borderBottom: '1px solid rgba(184,160,232,0.2)'
                            }}>
                                {[
                                    'Resume',
                                    'Version',
                                    'Applications',
                                    'Interviews',
                                    'Interview Rate'
                                ].map(heading => (
                                    <th
                                        key={heading}
                                        style={{
                                            padding: '13px 12px',
                                            color: '#B8A0E8',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {stats.map((resume, index) => (
                                <tr
                                    key={resume._id}
                                    style={{
                                        borderBottom: index !== stats.length - 1
                                            ? '1px solid rgba(184,160,232,0.1)'
                                            : 'none'
                                    }}
                                >
                                    <td style={{
                                        padding: '16px 12px',
                                        color: '#F0EAF7',
                                        fontSize: '13px',
                                        fontWeight: '600'
                                    }}>
                                        {resume.title}
                                    </td>

                                    <td style={{
                                        padding: '16px 12px',
                                        color: '#D5C9E8',
                                        fontSize: '13px'
                                    }}>
                                        {resume.version}
                                    </td>

                                    <td style={{
                                        padding: '16px 12px',
                                        color: '#BDB0D0',
                                        fontSize: '13px'
                                    }}>
                                        {resume.applicationCount}
                                    </td>

                                    <td style={{
                                        padding: '16px 12px',
                                        color: '#A8E6CF',
                                        fontSize: '13px',
                                        fontWeight: '600'
                                    }}>
                                        {resume.interviewCount}
                                    </td>

                                    <td style={{
                                        padding: '16px 12px',
                                        color: '#B8A0E8',
                                        fontSize: '13px',
                                        fontWeight: '600'
                                    }}>
                                        {resume.interviewRate}%
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}

export default ResumeStatsTable
