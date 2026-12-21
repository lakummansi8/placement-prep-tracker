
import { useEffect, useState } from 'react'

import API from '../api/axios'

import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import DueList from '../components/DueList'
import TopicChart from '../components/TopicChart'
import DeadlineList from '../components/DeadlineList'

const getList = (data, possibleKeys = []) => {
    if (Array.isArray(data)) {
        return data
    }

    if (Array.isArray(data?.data)) {
        return data.data
    }

    for (const key of possibleKeys) {
        if (Array.isArray(data?.[key])) {
            return data[key]
        }
    }

    return []
}

const Dashboard = () => {
    const [questions, setQuestions] = useState([])
    const [dueQuestions, setDueQuestions] = useState([])
    const [topics, setTopics] = useState([])
    const [companies, setCompanies] = useState([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true)
                setError('')

                const [
                    questionsResponse,
                    dueResponse,
                    statsResponse,
                    companiesResponse
                ] = await Promise.all([
                    API.get('/questions'),
                    API.get('/questions/due'),
                    API.get('/stats/topics'),
                    API.get('/companies')
                ])

                const allQuestions = getList(
                    questionsResponse.data,
                    ['questions']
                )

                const due = getList(
                    dueResponse.data,
                    ['questions', 'dueQuestions']
                )

                const topicData = getList(
                    statsResponse.data,
                    ['topics', 'stats', 'topicStats']
                )

                const companyData = getList(
                    companiesResponse.data,
                    ['companies']
                )

                setQuestions(allQuestions)
                setDueQuestions(due)

                setTopics(topicData.map(topic => {
                    const solved = Number(topic.solved || 0)
                    const total = Number(topic.total || 0)

                    return {
                        ...topic,
                        strength: topic.strength ??
                            topic.percentage ??
                            (total > 0
                                ? Math.round((solved / total) * 100)
                                : 0)
                    }
                }))

                setCompanies(companyData)

            } catch (err) {
                console.error('Dashboard error:', err)

                setError(
                    err.response?.data?.message ||
                    'Unable to load dashboard data. Please try again.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchDashboardData()
    }, [])

    const getDifficultyCount = (difficulty) => {
        return questions.filter(
            question =>
                question.difficulty?.toLowerCase() === difficulty &&
                !question.deleted
        ).length
    }

    const totalSolved = questions.length

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                background: '#211B32',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: '#B8A0E8',
                fontSize: '16px'
            }}>
                Loading your dashboard...
            </div>
        )
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: '#211B32',
            color: '#E9E1F2'
        }}>
            <Navbar />

            <main style={{
                maxWidth: '1250px',
                margin: '0 auto',
                padding: '30px 5%'
            }}>
                <div style={{ marginBottom: '28px' }}>
                    <p style={{
                        color: '#B8A0E8',
                        fontSize: '12px',
                        letterSpacing: '1.5px',
                        fontWeight: '700'
                    }}>
                        YOUR PLACEMENT JOURNEY
                    </p>

                    <h1 style={{
                        fontSize: '28px',
                        margin: '8px 0',
                        color: '#F0EAF7'
                    }}>
                        Dashboard
                    </h1>

                    <p style={{
                        color: '#A99CB8',
                        fontSize: '14px'
                    }}>
                        Track your progress and stay ready for placements.
                    </p>
                </div>

                {error && (
                    <div style={{
                        background: 'rgba(213,165,203,0.12)',
                        border: '1px solid rgba(213,165,203,0.35)',
                        color: '#F0BBD7',
                        padding: '15px',
                        borderRadius: '10px',
                        marginBottom: '22px'
                    }}>
                        {error}
                    </div>
                )}

                <section style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: '16px',
                    marginBottom: '28px'
                }}>
                    <StatCard
                        title="Total Solved"
                        count={totalSolved}
                        color="#B8A0E8"
                        description="Questions completed"
                    />

                    <StatCard
                        title="Easy"
                        count={getDifficultyCount('easy')}
                        color="#A8D8CB"
                        description="Easy questions solved"
                    />

                    <StatCard
                        title="Medium"
                        count={getDifficultyCount('medium')}
                        color="#B8C9F0"
                        description="Medium questions solved"
                    />

                    <StatCard
                        title="Hard"
                        count={getDifficultyCount('hard')}
                        color="#D5A5CB"
                        description="Hard questions solved"
                    />
                </section>

                <section style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
                    gap: '20px',
                    marginBottom: '20px'
                }}>
                    <DueList questions={dueQuestions} />
                    <TopicChart topics={topics} />
                </section>

                <section style={{ marginBottom: '20px' }}>
                    <DeadlineList companies={companies} />
                </section>
            </main>
        </div>
    )
}

export default Dashboard
