import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import API from '../api/axios'

import Navbar from '../components/Navbar'
import StoryForm from '../components/StoryForm'
import StoryCard from '../components/StoryCard'

const StoryWallPage = () => {
    const [stories, setStories] = useState([])
    const [company, setCompany] = useState('')
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [helpfulLoading, setHelpfulLoading] = useState(false)
    const [error, setError] = useState('')

    const getCurrentUserId = () => {
        try {
            const token = localStorage.getItem('token')
            if (!token) return null

            const payload = JSON.parse(
                atob(
                    token.split('.')[1]
                        .replace(/-/g, '+')
                        .replace(/_/g, '/')
                )
            )

            return payload.id || payload._id || null
        } catch {
            return null
        }
    }

    const currentUserId = getCurrentUserId()

    const fetchStories = async (searchCompany = '') => {
        try {
            setLoading(true)
            setError('')

            const response = await API.get('/stories', {
                params: searchCompany.trim()
                    ? { company: searchCompany.trim() }
                    : {}
            })

            setStories(response.data)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load interview stories.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStories()
    }, [])

    const handleFilter = (e) => {
        e.preventDefault()
        fetchStories(company)
    }

    const clearFilter = () => {
        setCompany('')
        fetchStories('')
    }

    const handleSubmit = async (storyData) => {
        try {
            setSubmitting(true)

            const response = await API.post('/stories', storyData)

            toast.success(
                response.data.message || 'Story shared successfully!'
            )

            await fetchStories(company)
            return true
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to share your story.'
            )
            return false
        } finally {
            setSubmitting(false)
        }
    }

    const handleHelpful = async (storyId) => {
        try {
            setHelpfulLoading(true)

            const response = await API.post(
                `/stories/${storyId}/helpful`
            )

            toast.success(
                response.data.message || 'Marked as helpful!'
            )

            await fetchStories(company)
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                'Unable to mark story as helpful.'
            )
        } finally {
            setHelpfulLoading(false)
        }
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">
                <div
                    style={{
                        maxWidth: '1080px',
                        margin: '0 auto',
                        color: '#F0EAF7'
                    }}
                >
                    <div style={{ marginBottom: '30px' }}>
                        <p className="dashboard-eyebrow">
                            COMMUNITY EXPERIENCE
                        </p>

                        <h1
                            style={{
                                fontSize: '32px',
                                fontWeight: '700',
                                color: '#F0EAF7',
                                margin: '8px 0',
                                letterSpacing: '-0.8px'
                            }}
                        >
                            Interview Story Wall
                        </h1>

                        <p
                            style={{
                                color: '#BDB0D0',
                                fontSize: '14px',
                                lineHeight: '1.6'
                            }}
                        >
                            Share your interview experiences and learn
                            from other students.
                        </p>
                    </div>

                    <StoryForm
                        onSubmit={handleSubmit}
                        loading={submitting}
                    />

                    <section
                        className="aurora-panel"
                        style={{
                            padding: '20px',
                            marginBottom: '24px',
                            borderRadius: '16px'
                        }}
                    >
                        <p className="dashboard-eyebrow">
                            EXPLORE EXPERIENCES
                        </p>

                        <h2
                            style={{
                                color: '#F0EAF7',
                                margin: '8px 0 18px',
                                fontSize: '19px'
                            }}
                        >
                            Find experiences by company
                        </h2>

                        <form
                            onSubmit={handleFilter}
                            style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '10px'
                            }}
                        >
                            <input
                                type="text"
                                value={company}
                                onChange={e => setCompany(e.target.value)}
                                placeholder="Enter company name"
                                style={{
                                    flex: '1',
                                    minWidth: '180px',
                                    padding: '12px',
                                    borderRadius: '9px',
                                    border: '1px solid rgba(184,160,232,0.25)',
                                    background: '#211B32',
                                    color: '#F0EAF7',
                                    outline: 'none'
                                }}
                            />

                            <button
                                type="submit"
                                style={{
                                    padding: '11px 20px',
                                    border: 'none',
                                    borderRadius: '9px',
                                    background: '#B8A0E8',
                                    color: '#211B32',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                }}
                            >
                                Search
                            </button>

                            <button
                                type="button"
                                onClick={clearFilter}
                                style={{
                                    padding: '11px 20px',
                                    border: '1px solid rgba(184,160,232,0.3)',
                                    borderRadius: '9px',
                                    background: 'transparent',
                                    color: '#B8A0E8',
                                    cursor: 'pointer'
                                }}
                            >
                                Clear
                            </button>
                        </form>
                    </section>

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'wrap',
                            marginBottom: '18px'
                        }}
                    >
                        <h2
                            style={{
                                color: '#D5A5CB',
                                margin: 0
                            }}
                        >
                            Shared Experiences
                        </h2>

                        <span
                            style={{
                                color: '#BDB0D0',
                                fontSize: '13px'
                            }}
                        >
                            {stories.length}{' '}
                            {stories.length === 1 ? 'story' : 'stories'}
                        </span>
                    </div>

                    {loading && (
                        <p className="aurora-loading">
                            Loading interview stories...
                        </p>
                    )}

                    {!loading && error && (
                        <div
                            className="dashboard-error"
                            style={{ padding: '15px' }}
                        >
                            {error}

                            <button
                                onClick={() => fetchStories(company)}
                                style={{
                                    marginLeft: '12px',
                                    color: '#B8A0E8',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {!loading && !error && stories.length === 0 && (
                        <section
                            className="aurora-panel"
                            style={{
                                padding: '35px 20px',
                                textAlign: 'center',
                                borderRadius: '16px'
                            }}
                        >
                            <h3 style={{ color: '#B8A0E8' }}>
                                No interview stories found
                            </h3>

                            <p style={{ color: '#BDB0D0' }}>
                                Be the first to share an interview experience!
                            </p>
                        </section>
                    )}

                    {!loading && !error && stories.map(story => (
                        <StoryCard
                            key={story._id}
                            story={{
                                ...story,
                                currentUserId
                            }}
                            onHelpful={handleHelpful}
                            helpfulLoading={helpfulLoading}
                        />
                    ))}
                </div>
            </main>
        </div>
    )
}

export default StoryWallPage