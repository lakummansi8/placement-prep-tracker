import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

import API from '../api/axios'
import Navbar from '../components/Navbar'
import ResumeStatsTable from '../components/ResumeStatsTable'

function ResumesPage() {
    const [resumes, setResumes] = useState([])
    const [stats, setStats] = useState([])

    const [title, setTitle] = useState('')
    const [version, setVersion] = useState('')
    const [file, setFile] = useState(null)

    const [loading, setLoading] = useState(true)
    const [uploading, setUploading] = useState(false)
    const [downloadingId, setDownloadingId] = useState(null)
    const [deletingId, setDeletingId] = useState(null)

    const fetchResumes = async () => {
        try {
            const [resumeResponse, statsResponse] = await Promise.all([
                API.get('/resumes'),
                API.get('/resumes/stats')
            ])

            setResumes(resumeResponse.data)
            setStats(statsResponse.data)

        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Failed to load resumes'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchResumes()
    }, [])

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0]

        if (!selectedFile) return

        const extension = selectedFile.name.split('.').pop().toLowerCase()

        if (
            extension !== 'pdf' ||
            selectedFile.type !== 'application/pdf'
        ) {
            toast.error('Only PDF files are allowed')
            e.target.value = ''
            setFile(null)
            return
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            toast.error('File size must be 5 MB or less')
            e.target.value = ''
            setFile(null)
            return
        }

        setFile(selectedFile)
    }

    const removeSelectedFile = () => {
        setFile(null)

        const fileInput = document.getElementById('resume-file')
        if (fileInput) fileInput.value = ''
    }

    const handleUpload = async (e) => {
        e.preventDefault()

        if (!title.trim() || !version.trim() || !file) {
            toast.error('Please enter all details and select a PDF file')
            return
        }

        const formData = new FormData()
        formData.append('title', title.trim())
        formData.append('version', version.trim())
        formData.append('file', file)

        try {
            setUploading(true)

            await API.post('/resumes', formData)

            toast.success('Resume uploaded successfully')

            setTitle('')
            setVersion('')
            setFile(null)

            const fileInput = document.getElementById('resume-file')
            if (fileInput) fileInput.value = ''

            await fetchResumes()

        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Resume upload failed'
            )
        } finally {
            setUploading(false)
        }
    }

    const handleDownload = async (resume) => {
        try {
            setDownloadingId(resume._id)

            const response = await API.get(
                `/resumes/${resume._id}/file`,
                { responseType: 'blob' }
            )

            const blobUrl = window.URL.createObjectURL(
                new Blob([response.data])
            )

            const link = document.createElement('a')
            link.href = blobUrl
            link.download = `${resume.title}.pdf`

            document.body.appendChild(link)
            link.click()
            link.remove()

            window.URL.revokeObjectURL(blobUrl)

        } catch (error) {
            toast.error('Unable to download resume')
        } finally {
            setDownloadingId(null)
        }
    }

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this resume?'
        )

        if (!confirmed) return

        try {
            setDeletingId(id)

            await API.delete(`/resumes/${id}`)

            toast.success('Resume deleted successfully')

            await fetchResumes()

        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Failed to delete resume'
            )
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div
            className="aurora-dashboard"
            style={{
                width: '100%',
                maxWidth: '100vw',
                minWidth: 0,
                boxSizing: 'border-box',
                overflowX: 'clip'
            }}
        >
            <Navbar />

            <main
                className="dashboard-content"
                style={{
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    overflowX: 'clip'
                }}
            >

                <div style={{
                    marginBottom: '30px',
                    minWidth: 0,
                    overflowWrap: 'anywhere'
                }}>
                    <p className="dashboard-eyebrow">
                        CAREER MANAGEMENT
                    </p>

                    <h1 style={{
                        fontSize: '30px',
                        fontWeight: '700',
                        marginBottom: '8px'
                    }}>
                        Resume Versions
                    </h1>

                    <p style={{
                        color: 'var(--text-secondary, #aaa)',
                        margin: 0
                    }}>
                        Manage your resumes and track which versions perform
                        better in company applications.
                    </p>
                </div>

                <section
                    className="aurora-panel"
                    style={{
                        padding: '25px',
                        borderRadius: '16px',
                        marginBottom: '25px',
                        width: '100%',
                        maxWidth: '100%',
                        minWidth: 0,
                        boxSizing: 'border-box'
                    }}
                >
                    <p className="dashboard-eyebrow">
                        ADD NEW RESUME
                    </p>

                    <h2 style={{
                        fontSize: '20px',
                        marginBottom: '20px'
                    }}>
                        Upload Resume Version
                    </h2>

                    <form onSubmit={handleUpload}>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                            gap: '16px',
                            width: '100%',
                            minWidth: 0
                        }}>
                            <div style={{ minWidth: 0 }}>
                                <label
                                    htmlFor="resume-title"
                                    style={{
                                        display: 'block',
                                        marginBottom: '8px'
                                    }}
                                >
                                    Resume Title
                                </label>

                                <input
                                    id="resume-title"
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Web Developer Resume"
                                    maxLength={100}
                                    required
                                    style={{
                                        width: '100%',
                                        maxWidth: '100%',
                                        boxSizing: 'border-box',
                                        padding: '12px',
                                        borderRadius: '9px',
                                        border: '1px solid var(--border-color, #444)',
                                        background: 'var(--surface-color, #211d2d)',
                                        color: 'inherit'
                                    }}
                                />
                            </div>

                            <div style={{ minWidth: 0 }}>
                                <label
                                    htmlFor="resume-version"
                                    style={{
                                        display: 'block',
                                        marginBottom: '8px'
                                    }}
                                >
                                    Version
                                </label>

                                <input
                                    id="resume-version"
                                    type="text"
                                    value={version}
                                    onChange={(e) => setVersion(e.target.value)}
                                    placeholder="e.g. V1, V2, ATS Version"
                                    maxLength={50}
                                    required
                                    style={{
                                        width: '100%',
                                        maxWidth: '100%',
                                        boxSizing: 'border-box',
                                        padding: '12px',
                                        borderRadius: '9px',
                                        border: '1px solid var(--border-color, #444)',
                                        background: 'var(--surface-color, #211d2d)',
                                        color: 'inherit'
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{
                            marginTop: '20px',
                            minWidth: 0
                        }}>
                            <label
                                style={{
                                    display: 'block',
                                    marginBottom: '10px',
                                    fontWeight: '500'
                                }}
                            >
                                Resume File
                            </label>

                            <label
                                htmlFor="resume-file"
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '30px 20px',
                                    border: '1.5px dashed rgba(184,160,232,0.5)',
                                    borderRadius: '14px',
                                    background: 'rgba(184,160,232,0.045)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    textAlign: 'center',
                                    boxSizing: 'border-box',
                                    width: '100%',
                                    maxWidth: '100%',
                                    overflowWrap: 'anywhere'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#B8A0E8'
                                    e.currentTarget.style.background = 'rgba(184,160,232,0.10)'
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(184,160,232,0.5)'
                                    e.currentTarget.style.background = 'rgba(184,160,232,0.045)'
                                }}
                            >
                                <input
                                    id="resume-file"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={handleFileChange}
                                    hidden
                                />

                                {file ? (
                                    <>
                                        <div style={{
                                            width: '54px',
                                            height: '54px',
                                            borderRadius: '14px',
                                            background: 'rgba(168,230,207,0.12)',
                                            color: '#A8E6CF',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '25px',
                                            marginBottom: '12px'
                                        }}>
                                            ✓
                                        </div>

                                        <p style={{
                                            color: '#F0EAF7',
                                            fontWeight: '600',
                                            margin: '0 0 6px',
                                            wordBreak: 'break-word'
                                        }}>
                                            {file.name}
                                        </p>

                                        <p style={{
                                            color: '#A8E6CF',
                                            fontSize: '12px',
                                            margin: 0
                                        }}>
                                            {(file.size / (1024 * 1024)).toFixed(2)} MB · PDF selected
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div style={{
                                            width: '54px',
                                            height: '54px',
                                            borderRadius: '14px',
                                            background: 'rgba(184,160,232,0.13)',
                                            color: '#B8A0E8',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '27px',
                                            marginBottom: '12px'
                                        }}>
                                            ↑
                                        </div>

                                        <p style={{
                                            color: '#F0EAF7',
                                            fontWeight: '600',
                                            margin: '0 0 6px'
                                        }}>
                                            Click to browse your resume
                                        </p>

                                        <p style={{
                                            color: '#B8A0E8',
                                            fontSize: '13px',
                                            margin: '0 0 8px'
                                        }}>
                                            Choose a PDF file from your computer
                                        </p>

                                        <span style={{
                                            color: '#91869F',
                                            fontSize: '12px'
                                        }}>
                                            PDF only · Maximum file size 5 MB
                                        </span>
                                    </>
                                )}
                            </label>

                            {file && (
                                <button
                                    type="button"
                                    onClick={removeSelectedFile}
                                    style={{
                                        marginTop: '10px',
                                        padding: '6px 12px',
                                        border: '1px solid rgba(229,140,160,0.4)',
                                        borderRadius: '7px',
                                        background: 'transparent',
                                        color: '#E58CA0',
                                        cursor: 'pointer',
                                        fontSize: '12px'
                                    }}
                                >
                                    Remove selected file
                                </button>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={uploading}
                            style={{
                                marginTop: '20px',
                                padding: '11px 22px',
                                border: 'none',
                                borderRadius: '9px',
                                background: 'var(--accent-color, #a78bfa)',
                                color: '#171321',
                                fontWeight: '600',
                                cursor: uploading ? 'not-allowed' : 'pointer',
                                opacity: uploading ? 0.7 : 1
                            }}
                        >
                            {uploading ? 'Uploading...' : 'Upload Resume'}
                        </button>
                    </form>
                </section>

                <section
                    className="aurora-panel"
                    style={{
                        padding: '25px',
                        borderRadius: '16px',
                        width: '100%',
                        maxWidth: '100%',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        overflowX: 'clip'
                    }}
                >
                    <p className="dashboard-eyebrow">
                        YOUR RESUMES
                    </p>

                    <h2 style={{
                        fontSize: '20px',
                        marginBottom: '20px'
                    }}>
                        Uploaded Versions
                    </h2>

                    {loading ? (
                        <p>Loading resumes...</p>
                    ) : resumes.length === 0 ? (
                        <div className="empty-state">
                            <h3>No resumes uploaded yet</h3>
                            <p>Upload your first resume version to get started.</p>
                        </div>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
                            gap: '16px',
                            width: '100%',
                            minWidth: 0
                        }}>
                            {resumes.map((resume) => (
                                <div
                                    key={resume._id}
                                    style={{
                                        padding: '18px',
                                        borderRadius: '12px',
                                        border: '1px solid var(--border-color, #444)',
                                        background: 'var(--surface-color, #211d2d)',
                                        minWidth: 0,
                                        maxWidth: '100%',
                                        boxSizing: 'border-box',
                                        overflowWrap: 'anywhere'
                                    }}
                                >
                                    <h3 style={{
                                        fontSize: '17px',
                                        marginBottom: '8px',
                                        overflowWrap: 'anywhere'
                                    }}>
                                        {resume.title}
                                    </h3>

                                    <p style={{
                                        color: 'var(--text-secondary, #aaa)',
                                        fontSize: '13px',
                                        marginBottom: '16px',
                                        overflowWrap: 'anywhere'
                                    }}>
                                        Version: {resume.version}
                                    </p>

                                    <div style={{
                                        display: 'flex',
                                        gap: '10px',
                                        flexWrap: 'wrap'
                                    }}>
                                        <button
                                            type="button"
                                            onClick={() => handleDownload(resume)}
                                            disabled={downloadingId === resume._id}
                                            style={{
                                                padding: '8px 13px',
                                                border: 'none',
                                                borderRadius: '8px',
                                                background: 'var(--accent-color, #a78bfa)',
                                                color: '#171321',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {downloadingId === resume._id
                                                ? 'Downloading...'
                                                : 'Download'}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(resume._id)}
                                            disabled={deletingId === resume._id}
                                            style={{
                                                padding: '8px 13px',
                                                border: '1px solid #d66b83',
                                                borderRadius: '8px',
                                                background: 'transparent',
                                                color: '#e58ca0',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {deletingId === resume._id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <div style={{
                    width: '100%',
                    maxWidth: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    overflowX: 'auto',
                    marginTop: '25px'
                }}>
                    <ResumeStatsTable stats={stats} />
                </div>

            </main>
        </div>
    )
}

export default ResumesPage