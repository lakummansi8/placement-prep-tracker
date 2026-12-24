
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
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap'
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
            boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
            transition: 'all 0.25s ease'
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
        invalidItem: {
            background: 'rgba(242,139,157,0.07)',
            border: '1px solid rgba(242,139,157,0.28)',
            borderRadius: '12px',
            padding: '14px 16px'
        },
        itemTitle: {
            fontSize: '14px',
            fontWeight: '600',
            color: '#F2EDFF',
            margin: '0 0 7px'
        },
        invalidTitle: {
            fontSize: '14px',
            fontWeight: '600',
            color: '#FDA4AF',
            margin: '0 0 7px'
        },
        itemDetails: {
            fontSize: '13px',
            color: '#AAA2BD',
            margin: 0
        },
        invalidDetails: {
            fontSize: '13px',
            color: '#F28B9D',
            margin: '4px 0 0'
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
            padding: '13px 23px',
            border: 'none',
            borderRadius: '11px',
            background: 'linear-gradient(135deg, #A78BFA, #8B70E8)',
            color: '#171226',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 5px 18px rgba(167,139,250,0.2)',
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap'
        }
    }

    const SummaryCard = ({ label, value, color }) => (
        <div className="duplicate-summary-card" style={styles.summaryCard}>
            <p style={styles.cardLabel}>{label}</p>
            <h2 style={{ ...styles.cardNumber, color }}>{value}</h2>
        </div>
    )

    return (
        <div style={styles.container}>
            <style>{`
                .duplicate-report .import-more-button:hover {
                    filter: brightness(1.12);
                    opacity: 0.9;
                    transform: translateY(-2px);
                    box-shadow: 0 8px 22px rgba(167,139,250,0.35);
                }

                .duplicate-report .import-more-button:active {
                    transform: scale(0.98);
                }

                .duplicate-report .duplicate-summary-card:hover {
                    transform: translateY(-4px);
                    border-color: rgba(184,160,232,0.35);
                    box-shadow:
                        0 14px 30px rgba(0,0,0,0.22),
                        0 0 20px rgba(184,160,232,0.10);
                }

                @media (max-width: 600px) {
                    .duplicate-report .report-header {
                        align-items: flex-start !important;
                        flex-direction: column !important;
                    }

                    .duplicate-report .import-more-button {
                        width: 100%;
                    }

                    .duplicate-report .report-panel {
                        padding: 18px !important;
                    }
                }
            `}</style>

            <div className="duplicate-report" style={{ display: 'contents' }}>

                {/* Report Heading and Import More Button */}
                <div className="report-header" style={styles.header}>
                    <div>
                        <h2 style={styles.heading}>Import Report</h2>
                        <p style={styles.subtitle}>
                            Here's a summary of your question import.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="import-more-button"
                        onClick={onReset}
                        style={styles.button}
                    >
                        + Import More Questions
                    </button>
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
                        value={summary.invalid ?? invalidRows.length}
                        color="#FDA4AF"
                    />
                </div>

                {/* Successfully Imported Questions */}
                <div className="report-panel" style={styles.panel}>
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
                        <p style={styles.empty}>
                            No new questions imported.
                        </p>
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
                <div className="report-panel" style={styles.panel}>
                    <h3 style={styles.panelHeading}>
                        <span style={{ color: '#FBBF91' }}>↻ </span>
                        Duplicate Questions
                    </h3>

                    {duplicates.length === 0 ? (
                        <p style={styles.empty}>
                            No duplicates found.
                        </p>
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

                {/* Invalid Rows - Red Warning Section */}
                <div
                    className="report-panel"
                    style={{
                        ...styles.panel,
                        border: '1px solid rgba(242,139,157,0.25)'
                    }}
                >
                    <h3 style={{
                        ...styles.panelHeading,
                        color: '#FDA4AF'
                    }}>
                        <span>⚠ </span>
                        Invalid Rows
                    </h3>

                    {invalidRows.length === 0 ? (
                        <p style={styles.empty}>
                            No invalid rows found.
                        </p>
                    ) : (
                        invalidRows.map((item, index) => (
                            <div
                                key={index}
                                style={styles.invalidItem}
                            >
                                <p style={styles.invalidTitle}>
                                    {item.title || 'Untitled question'}
                                </p>

                                <p style={styles.invalidDetails}>
                                    Row: {item.row ?? '-'}
                                </p>

                                <p style={styles.invalidDetails}>
                                    {item.reason || 'Invalid data'}
                                </p>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    )
}

export default DuplicateReport
