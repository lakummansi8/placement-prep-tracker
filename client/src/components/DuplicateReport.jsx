
const DuplicateReport = ({ report, onReset }) => {
    if (!report) return null

    const {
        summary = {},
        importedQuestions = [],
        duplicates = [],
        invalidRows = []
    } = report

    const styles = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            marginTop: '30px',
            color: '#F3F0FF'
        },
        heading: {
            fontSize: '24px',
            fontWeight: '700',
            margin: 0,
            color: '#F5F1FF'
        },
        subtitle: {
            color: '#A9A1BD',
            fontSize: '14px',
            marginTop: '7px'
        },
        summaryGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '15px'
        },
        summaryCard: {
            background: 'linear-gradient(145deg, #211B35, #191629)',
            border: '1px solid #39304F',
            borderRadius: '16px',
            padding: '20px',
            boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
        },
        cardLabel: {
            color: '#AAA1C0',
            fontSize: '13px',
            margin: '0 0 12px'
        },
        cardNumber: {
            fontSize: '29px',
            fontWeight: '700',
            margin: 0
        },
        panel: {
            background: '#1D192B',
            border: '1px solid #373047',
            borderRadius: '17px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
        },
        panelHeading: {
            fontSize: '17px',
            fontWeight: '650',
            margin: 0,
            color: '#F0ECFA'
        },
        item: {
            background: '#272137',
            border: '1px solid #39314D',
            borderRadius: '12px',
            padding: '14px 16px'
        },
        itemTitle: {
            fontSize: '14px',
            fontWeight: '600',
            color: '#F2EDFF',
            margin: '0 0 7px'
        },
        itemDetails: {
            fontSize: '13px',
            color: '#AAA2BD',
            margin: 0
        },
        empty: {
            color: '#A9A1BD',
            fontSize: '14px',
            background: '#272137',
            padding: '15px',
            borderRadius: '10px',
            margin: 0
        },
        button: {
            alignSelf: 'flex-start',
            padding: '13px 23px',
            border: 'none',
            borderRadius: '11px',
            background: 'linear-gradient(135deg, #A78BFA, #8B70E8)',
            color: '#171226',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 5px 18px rgba(167,139,250,0.2)',
            transition: '0.2s ease'
        }
    }

    const SummaryCard = ({ label, value, color }) => (
        <div style={styles.summaryCard}>
            <p style={styles.cardLabel}>{label}</p>
            <h2 style={{ ...styles.cardNumber, color }}>{value}</h2>
        </div>
    )

    return (
        <div style={styles.container}>

            {/* Report Heading */}
            <div>
                <h2 style={styles.heading}>Import Report</h2>
                <p style={styles.subtitle}>
                    Here's a summary of your question import.
                </p>
            </div>

            {/* Summary Cards */}
            <div style={styles.summaryGrid}>
                <SummaryCard
                    label="Total Rows"
                    value={summary.totalRows ?? 0}
                    color="#C4B5FD"
                />

                <SummaryCard
                    label="Successfully Imported"
                    value={summary.imported ?? 0}
                    color="#6EE7B7"
                />

                <SummaryCard
                    label="Duplicates"
                    value={summary.duplicates ?? 0}
                    color="#FBBF91"
                />

                <SummaryCard
                    label="Invalid Rows"
                    value={summary.invalid ?? 0}
                    color="#FDA4AF"
                />
            </div>

            {/* Successfully Imported Questions */}
            <div style={styles.panel}>
                <div>
                    <h3 style={styles.panelHeading}>
                        <span style={{ color: '#6EE7B7' }}>✓ </span>
                        Successfully Imported Questions
                    </h3>
                    <p style={styles.subtitle}>
                        {importedQuestions.length} questions added to your tracker
                    </p>
                </div>

                {importedQuestions.length === 0 ? (
                    <p style={styles.empty}>No new questions imported.</p>
                ) : (
                    importedQuestions.map((question, index) => (
                        <div
                            key={question._id || index}
                            style={styles.item}
                        >
                            <p style={styles.itemTitle}>
                                {question.title}
                            </p>
                            <p style={styles.itemDetails}>
                                {question.topic} · {question.difficulty}
                            </p>
                        </div>
                    ))
                )}
            </div>

            {/* Duplicate Questions */}
            <div style={styles.panel}>
                <h3 style={styles.panelHeading}>
                    <span style={{ color: '#FBBF91' }}>↻ </span>
                    Duplicate Questions
                </h3>

                {duplicates.length === 0 ? (
                    <p style={styles.empty}>No duplicates found.</p>
                ) : (
                    duplicates.map((item, index) => (
                        <div key={index} style={styles.item}>
                            <p style={styles.itemTitle}>
                                {item.title || 'Untitled question'}
                            </p>
                            <p style={styles.itemDetails}>
                                Row: {item.row ?? '-'}
                            </p>
                            <p style={styles.itemDetails}>
                                {item.reason || 'Duplicate question'}
                            </p>
                        </div>
                    ))
                )}
            </div>

            {/* Invalid Rows */}
            <div style={styles.panel}>
                <h3 style={styles.panelHeading}>
                    <span style={{ color: '#FDA4AF' }}>!</span>
                    {' '}Invalid Rows
                </h3>

                {invalidRows.length === 0 ? (
                    <p style={styles.empty}>No invalid rows found.</p>
                ) : (
                    invalidRows.map((item, index) => (
                        <div key={index} style={styles.item}>
                            <p style={styles.itemTitle}>
                                {item.title || 'Untitled question'}
                            </p>
                            <p style={styles.itemDetails}>
                                Row: {item.row ?? '-'}
                            </p>
                            <p style={styles.itemDetails}>
                                {item.reason || 'Invalid data'}
                            </p>
                        </div>
                    ))
                )}
            </div>

            {/* Import More Button */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    paddingTop: '5px',
                    paddingBottom: '15px'
                }}
            >
                <button
                    type="button"
                    onClick={onReset}
                    style={styles.button}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)'
                        e.currentTarget.style.boxShadow =
                            '0 8px 22px rgba(167,139,250,0.35)'
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)'
                        e.currentTarget.style.boxShadow =
                            '0 5px 18px rgba(167,139,250,0.2)'
                    }}
                >
                    + Import More Questions
                </button>
            </div>

        </div>
    )
}

export default DuplicateReport
