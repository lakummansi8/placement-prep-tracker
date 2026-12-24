
import { useState } from 'react'
import toast from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import DuplicateReport from '../components/DuplicateReport'

const ImportQuestionsPage = () => {
    const [platform, setPlatform] = useState('leetcode')
    const [mode, setMode] = useState('upload')
    const [file, setFile] = useState(null)
    const [csvText, setCsvText] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [report, setReport] = useState(null)

    const styles = {
        page: {
            minHeight: '100vh',
            color: '#F0EAF7',
            overflowX: 'hidden'
        },
        content: {
            width: '100%',
            maxWidth: '1050px',
            boxSizing: 'border-box',
            margin: '0 auto',
            padding: '38px 24px 60px'
        },
        heading: {
            marginBottom: '30px'
        },
        eyebrow: {
            color: '#B8A0E8',
            fontSize: '11px',
            fontWeight: '700',
            letterSpacing: '2px',
            marginBottom: '12px'
        },
        title: {
            fontSize: 'clamp(27px, 4vw, 38px)',
            fontWeight: '750',
            letterSpacing: '-1.2px',
            margin: '0 0 10px',
            color: '#F5F0FC'
        },
        subtitle: {
            color: '#AAA0BB',
            fontSize: '14px',
            lineHeight: '1.7',
            margin: 0
        },
        layout: {
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.7fr) minmax(0, 0.8fr)',
            gap: '22px',
            alignItems: 'start'
        },
        panel: {
            minWidth: 0,
            boxSizing: 'border-box',
            background: 'linear-gradient(145deg, rgba(55,43,72,0.96), rgba(35,28,49,0.98))',
            border: '1px solid rgba(184,160,232,0.16)',
            borderRadius: '20px',
            padding: '28px',
            boxShadow: '0 18px 50px rgba(0,0,0,0.18)'
        },
        sectionTitle: {
            fontSize: '17px',
            fontWeight: '650',
            color: '#F3EDF9',
            margin: '0 0 7px'
        },
        sectionDescription: {
            color: '#A99FBA',
            fontSize: '12px',
            margin: '0 0 24px',
            lineHeight: '1.6'
        },
        label: {
            display: 'block',
            color: '#DED5EB',
            fontSize: '13px',
            fontWeight: '600',
            marginBottom: '10px'
        },
        select: {
            width: '100%',
            boxSizing: 'border-box',
            padding: '13px 14px',
            borderRadius: '11px',
            background: '#211B32',
            color: '#F0EAF7',
            border: '1px solid rgba(184,160,232,0.25)',
            outline: 'none',
            fontSize: '13px',
            cursor: 'pointer'
        },
        methodContainer: {
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '10px',
            padding: '5px',
            background: 'rgba(20,16,30,0.55)',
            borderRadius: '13px',
            border: '1px solid rgba(184,160,232,0.12)'
        },
        methodButton: (active) => ({
            padding: '13px 10px',
            borderRadius: '9px',
            border: active ? '1px solid rgba(207,187,255,0.55)' : '1px solid transparent',
            background: active ? 'linear-gradient(135deg, #C7B1F2, #A98BE0)' : 'transparent',
            color: active ? '#21182F' : '#BDB2CE',
            fontSize: '13px',
            fontWeight: '650',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
        }),
        uploadArea: {
            border: '1.5px dashed rgba(184,160,232,0.38)',
            borderRadius: '15px',
            background: 'rgba(184,160,232,0.045)',
            padding: '32px 20px',
            textAlign: 'center'
        },
        textarea: {
            width: '100%',
            boxSizing: 'border-box',
            padding: '16px',
            borderRadius: '12px',
            background: '#211B32',
            color: '#F0EAF7',
            border: '1px solid rgba(184,160,232,0.25)',
            outline: 'none',
            resize: 'vertical',
            fontSize: '12px',
            lineHeight: '1.7',
            fontFamily: 'monospace'
        },
        primaryButton: {
            width: '100%',
            boxSizing: 'border-box',
            padding: '14px 20px',
            borderRadius: '11px',
            border: 'none',
            background: 'linear-gradient(110deg, #CBB7F5, #A98AE3)',
            color: '#21182F',
            fontWeight: '750',
            fontSize: '13px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.65 : 1,
            boxShadow: '0 7px 20px rgba(169,138,227,0.19)'
        },
        sideCard: {
            minWidth: 0,
            boxSizing: 'border-box',
            background: 'linear-gradient(145deg, rgba(48,39,65,0.9), rgba(34,27,48,0.95))',
            border: '1px solid rgba(184,160,232,0.13)',
            borderRadius: '18px',
            padding: '22px'
        }
    }

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]

        if (!selectedFile) return

        if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
            setError('Please select a CSV file.')
            setFile(null)
            e.target.value = ''
            return
        }

        if (selectedFile.size > 2 * 1024 * 1024) {
            setError('File size must be less than 2 MB.')
            setFile(null)
            e.target.value = ''
            return
        }

        setError('')
        setFile(selectedFile)
    }

    const handleImport = async (e) => {
        e.preventDefault()
        setError('')

        if (mode === 'upload' && !file) {
            setError('Please select a CSV file.')
            return
        }

        if (mode === 'paste' && !csvText.trim()) {
            setError('Please paste your CSV data.')
            return
        }

        try {
            setLoading(true)

            let response

            if (mode === 'upload') {
                const formData = new FormData()
                formData.append('platform', platform)
                formData.append('file', file)

                response = await API.post('/import/questions', formData)
            } else {
                response = await API.post('/import/questions', {
                    platform,
                    csv: csvText
                })
            }

            setReport(response.data)
            toast.success('Questions imported successfully!')
        } catch (err) {
            const message =
                err.response?.data?.message ||
                'Unable to import questions. Please try again.'

            setError(message)
            toast.error(message)
        } finally {
            setLoading(false)
        }
    }

    const resetImport = () => {
        setReport(null)
        setFile(null)
        setCsvText('')
        setError('')
    }

    const removeFile = () => {
        setFile(null)
        setError('')
        const input = document.getElementById('csvFile')
        if (input) input.value = ''
    }

    return (
        <div className="aurora-dashboard import-questions-page" style={styles.page}>
            <style>{`
                .import-questions-page,
                .import-questions-page * {
                    box-sizing: border-box;
                }

                .import-questions-page .import-content {
                    width: 100%;
                }

                .import-questions-page .import-layout {
                    min-width: 0;
                }

                .import-questions-page .import-panel,
                .import-questions-page .import-side-card {
                    min-width: 0;
                }

                .import-questions-page input,
                .import-questions-page select,
                .import-questions-page textarea,
                .import-questions-page button {
                    max-width: 100%;
                }

                .import-questions-page textarea {
                    overflow-wrap: anywhere;
                }

                @media (max-width: 900px) {
                    .import-questions-page .import-layout {
                        grid-template-columns: minmax(0, 1fr) !important;
                    }
                }

                @media (max-width: 600px) {
                    .import-questions-page .import-content {
                        padding: 26px 16px 40px !important;
                    }

                    .import-questions-page .import-heading {
                        margin-bottom: 22px !important;
                    }

                    .import-questions-page .import-panel {
                        padding: 20px 16px !important;
                        border-radius: 16px !important;
                    }

                    .import-questions-page .import-side-card {
                        padding: 18px 16px !important;
                        border-radius: 16px !important;
                    }

                    .import-questions-page .import-method-container {
                        grid-template-columns: minmax(0, 1fr) !important;
                    }

                    .import-questions-page .import-upload-area {
                        padding: 24px 14px !important;
                    }

                    .import-questions-page .import-file-row {
                        align-items: flex-start !important;
                        flex-wrap: wrap !important;
                    }

                    .import-questions-page .import-file-details {
                        flex: 1 1 150px;
                    }

                    .import-questions-page .import-file-remove {
                        margin-left: auto;
                    }

                    .import-questions-page .import-primary-button {
                        padding: 13px 12px !important;
                        font-size: 12px !important;
                    }
                }

                @media (max-width: 380px) {
                    .import-questions-page .import-content {
                        padding-left: 12px !important;
                        padding-right: 12px !important;
                    }

                    .import-questions-page .import-panel,
                    .import-questions-page .import-side-card {
                        padding-left: 13px !important;
                        padding-right: 13px !important;
                    }

                    .import-questions-page .import-title {
                        font-size: 27px !important;
                    }
                }
            `}</style>

            <Navbar />

            <main className="dashboard-content import-content" style={styles.content}>
                <div className="import-heading" style={styles.heading}>
                    <p style={styles.eyebrow}>QUESTION MANAGEMENT / IMPORT</p>

                    <h1 className="import-title" style={styles.title}>
                        Import Questions
                    </h1>

                    <p style={styles.subtitle}>
                        Bring your coding practice history into one place.
                        Import multiple solved questions without adding them one by one.
                    </p>
                </div>

                {report ? (
                    <DuplicateReport
                        report={report}
                        onReset={resetImport}
                    />
                ) : (
                    <div className="import-layout" style={styles.layout}>
                        <section className="import-panel" style={styles.panel}>
                            <h2 style={styles.sectionTitle}>Import your questions</h2>

                            <p style={styles.sectionDescription}>
                                Choose your coding platform and provide your CSV data.
                            </p>

                            <form onSubmit={handleImport}>
                                <div style={{ marginBottom: '25px' }}>
                                    <label htmlFor="platform" style={styles.label}>
                                        Coding platform
                                    </label>

                                    <select
                                        id="platform"
                                        value={platform}
                                        onChange={(e) => setPlatform(e.target.value)}
                                        style={styles.select}
                                    >
                                        <option value="leetcode">LeetCode</option>
                                        <option value="geeksforgeeks">GeeksforGeeks</option>
                                        <option value="hackerrank">HackerRank</option>
                                        <option value="codeforces">Codeforces</option>
                                        <option value="codechef">CodeChef</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div style={{ marginBottom: '25px' }}>
                                    <label style={styles.label}>
                                        Choose import method
                                    </label>

                                    <div
                                        className="import-method-container"
                                        style={styles.methodContainer}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMode('upload')
                                                setError('')
                                            }}
                                            style={styles.methodButton(mode === 'upload')}
                                        >
                                            Upload CSV
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMode('paste')
                                                setError('')
                                            }}
                                            style={styles.methodButton(mode === 'paste')}
                                        >
                                            Paste CSV
                                        </button>
                                    </div>
                                </div>

                                {mode === 'upload' ? (
                                    <div style={{ marginBottom: '25px' }}>
                                        <label htmlFor="csvFile" style={styles.label}>
                                            Select your CSV file
                                        </label>

                                        <div
                                            className="import-upload-area"
                                            style={styles.uploadArea}
                                        >
                                            <div style={{
                                                width: '55px',
                                                height: '55px',
                                                display: 'grid',
                                                placeItems: 'center',
                                                margin: '0 auto 15px',
                                                borderRadius: '16px',
                                                background: 'rgba(184,160,232,0.14)',
                                                color: '#CBB7F5',
                                                fontSize: '27px'
                                            }}>
                                                ↑
                                            </div>

                                            <h3 style={{
                                                margin: '0 0 8px',
                                                fontSize: '15px',
                                                color: '#F0EAF7'
                                            }}>
                                                Upload your question file
                                            </h3>

                                            <p style={{
                                                margin: '0 0 20px',
                                                fontSize: '12px',
                                                color: '#A99FBA'
                                            }}>
                                                CSV format only · Maximum size 2 MB
                                            </p>

                                            <label
                                                htmlFor="csvFile"
                                                style={{
                                                    display: 'inline-block',
                                                    padding: '11px 24px',
                                                    borderRadius: '10px',
                                                    background: 'linear-gradient(110deg, #CBB7F5, #A98AE3)',
                                                    color: '#21182F',
                                                    fontSize: '12px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer',
                                                    boxShadow: '0 5px 16px rgba(169,138,227,0.2)'
                                                }}
                                            >
                                                Choose CSV File
                                            </label>

                                            <input
                                                id="csvFile"
                                                type="file"
                                                accept=".csv"
                                                onChange={handleFileChange}
                                                style={{ display: 'none' }}
                                            />

                                            {file && (
                                                <div
                                                    className="import-file-row"
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        gap: '12px',
                                                        marginTop: '22px',
                                                        padding: '13px',
                                                        borderRadius: '11px',
                                                        background: 'rgba(128,210,177,0.09)',
                                                        border: '1px solid rgba(128,210,177,0.2)'
                                                    }}
                                                >
                                                    <div
                                                        className="import-file-details"
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '10px',
                                                            minWidth: 0,
                                                            textAlign: 'left'
                                                        }}
                                                    >
                                                        <span style={{ fontSize: '20px' }}>
                                                            📄
                                                        </span>

                                                        <div style={{ minWidth: 0 }}>
                                                            <p style={{
                                                                color: '#9CE2C3',
                                                                fontSize: '12px',
                                                                fontWeight: '600',
                                                                margin: 0,
                                                                overflowWrap: 'anywhere'
                                                            }}>
                                                                {file.name}
                                                            </p>

                                                            <p style={{
                                                                color: '#8FAE9F',
                                                                fontSize: '10px',
                                                                margin: '4px 0 0'
                                                            }}>
                                                                {(file.size / 1024).toFixed(1)} KB
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="import-file-remove"
                                                        onClick={removeFile}
                                                        style={{
                                                            border: 'none',
                                                            background: 'transparent',
                                                            color: '#F28B9D',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            fontWeight: '600',
                                                            flexShrink: 0
                                                        }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ marginBottom: '25px' }}>
                                        <label htmlFor="csvText" style={styles.label}>
                                            Paste your CSV data
                                        </label>

                                        <textarea
                                            id="csvText"
                                            value={csvText}
                                            onChange={(e) => setCsvText(e.target.value)}
                                            placeholder={'title,externalId,topic,difficulty,link,solvedOn,notes\nTwo Sum,1,Arrays,easy,...'}
                                            rows={9}
                                            style={styles.textarea}
                                        />

                                        <p style={{
                                            color: '#8F85A2',
                                            fontSize: '11px',
                                            marginTop: '8px'
                                        }}>
                                            Make sure the first row contains the column names.
                                        </p>
                                    </div>
                                )}

                                {error && (
                                    <div style={{
                                        padding: '12px 14px',
                                        borderRadius: '10px',
                                        background: 'rgba(242,139,157,0.09)',
                                        border: '1px solid rgba(242,139,157,0.2)',
                                        color: '#F28B9D',
                                        fontSize: '12px',
                                        marginBottom: '18px'
                                    }}>
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="import-primary-button"
                                    style={styles.primaryButton}
                                >
                                    {loading ? 'Importing questions...' : 'Import Questions →'}
                                </button>
                            </form>
                        </section>

                        <aside className="import-side-card" style={styles.sideCard}>
                            <div style={{
                                width: '42px',
                                height: '42px',
                                display: 'grid',
                                placeItems: 'center',
                                borderRadius: '12px',
                                background: 'rgba(184,160,232,0.13)',
                                color: '#CBB7F5',
                                fontSize: '20px',
                                marginBottom: '17px'
                            }}>
                                ☷
                            </div>

                            <h3 style={{
                                fontSize: '16px',
                                margin: '0 0 9px',
                                color: '#F0EAF7'
                            }}>
                                CSV format guide
                            </h3>

                            <p style={{
                                color: '#A99FBA',
                                fontSize: '12px',
                                lineHeight: '1.7',
                                margin: '0 0 20px'
                            }}>
                                Your CSV file must contain these columns to import questions correctly.
                            </p>

                            <div style={{
                                padding: '14px',
                                borderRadius: '11px',
                                background: 'rgba(20,16,30,0.45)',
                                border: '1px solid rgba(184,160,232,0.1)'
                            }}>
                                <p style={{
                                    fontSize: '10px',
                                    color: '#B8A0E8',
                                    fontWeight: '700',
                                    letterSpacing: '1px',
                                    margin: '0 0 12px'
                                }}>
                                    REQUIRED COLUMNS
                                </p>

                                {['title', 'externalId', 'topic', 'difficulty'].map((column) => (
                                    <div
                                        key={column}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '9px',
                                            marginBottom: '10px',
                                            fontSize: '12px',
                                            color: '#E4DCEF'
                                        }}
                                    >
                                        <span style={{ color: '#9CE2C3' }}>✓</span>
                                        {column}
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginTop: '17px' }}>
                                <p style={{
                                    fontSize: '10px',
                                    color: '#B8A0E8',
                                    fontWeight: '700',
                                    letterSpacing: '1px',
                                    margin: '0 0 10px'
                                }}>
                                    OPTIONAL COLUMNS
                                </p>

                                <p style={{
                                    color: '#BDB2CE',
                                    fontSize: '11px',
                                    lineHeight: '1.9',
                                    margin: 0
                                }}>
                                    link · solvedOn · notes
                                </p>
                            </div>

                            <div style={{
                                borderTop: '1px solid rgba(184,160,232,0.13)',
                                marginTop: '20px',
                                paddingTop: '17px'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    fontSize: '11px',
                                    marginBottom: '12px'
                                }}>
                                    <span style={{ color: '#A99FBA' }}>File size limit</span>
                                    <strong style={{ color: '#E9E0F5' }}>2 MB</strong>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    fontSize: '11px'
                                }}>
                                    <span style={{ color: '#A99FBA' }}>Question limit</span>
                                    <strong style={{ color: '#E9E0F5' }}>1,000</strong>
                                </div>
                            </div>

                            <div style={{
                                marginTop: '20px',
                                padding: '12px',
                                borderRadius: '10px',
                                background: 'rgba(139,196,255,0.07)',
                                border: '1px solid rgba(139,196,255,0.12)'
                            }}>
                                <p style={{
                                    color: '#A8D1FF',
                                    fontSize: '11px',
                                    lineHeight: '1.6',
                                    margin: 0
                                }}>
                                    Your imported questions will be added to your personal question tracker. Duplicate entries are checked during import.
                                </p>
                            </div>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    )
}

export default ImportQuestionsPage
