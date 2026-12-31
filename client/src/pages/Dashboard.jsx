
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
    const [streak, setStreak] = useState(0)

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
                    companiesResponse,
                    streakResponse
                ] = await Promise.all([
                    API.get('/questions'),
                    API.get('/questions/due'),
                    API.get('/stats/topics'),
                    API.get('/companies'),
                    API.get('/questions/streak')
                ])

                const allQuestions = getList(
                    questionsResponse.data,
                    ['questions']
                )

                const due = getList(
                    dueResponse.data,
                    ['questions', 'dueQuestions']
                )

                const topicStats = statsResponse.data?.stats || {}

                const topicData = Object.entries(topicStats).map(
                    ([topic, solved]) => ({
                        topic,
                        solved: Number(solved)
                    })
                )

                topicData.sort((a, b) => a.solved - b.solved)

                const companyData = getList(
                    companiesResponse.data,
                    ['companies']
                )

                setQuestions(allQuestions)
                setDueQuestions(due)
                setTopics(topicData)
                setCompanies(companyData)
                setStreak(Number(streakResponse.data?.streak) || 0)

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
        return questions.filter(question =>
            question.difficulty?.toLowerCase() === difficulty
        ).length
    }

    if (loading) {
        return (
            <div className="aurora-loading">
                <div className="loading-spinner"></div>
                <p>Preparing your dashboard...</p>
            </div>
        )
    }

    return (
        <div className="aurora-dashboard">
            <Navbar />

            <main className="dashboard-content">

                <section className="dashboard-welcome">
                    <div>
                        <span className="dashboard-eyebrow">
                            YOUR PLACEMENT JOURNEY
                        </span>

                        <h1>Dashboard</h1>

                        <p>
                            Your preparation, progress and upcoming opportunities
                            in one place.
                        </p>
                    </div>

                    <div className="dashboard-date">
                        {new Date().toLocaleDateString('en-IN', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                        })}
                    </div>
                </section>

                {error && (
                    <div className="dashboard-error">
                        <span>{error}</span>

                        <button onClick={() => window.location.reload()}>
                            Retry
                        </button>
                    </div>
                )}

                <section className="stats-grid">
                    <StatCard
                        title="TOTAL SOLVED"
                        count={questions.length}
                        color="#B8A0E8"
                        description="Questions completed"
                    />

                    <StatCard
                        title="EASY QUESTIONS"
                        count={getDifficultyCount('easy')}
                        color="#A8D8CB"
                        description="Easy level completed"
                    />

                    <StatCard
                        title="MEDIUM QUESTIONS"
                        count={getDifficultyCount('medium')}
                        color="#B8C9F0"
                        description="Medium level completed"
                    />

                    <StatCard
                        title="HARD QUESTIONS"
                        count={getDifficultyCount('hard')}
                        color="#D5A5CB"
                        description="Hard level completed"
                    />
                </section>

                <section className="streak-card">
                    <div className="streak-icon">
                        🔥
                    </div>

                    <div className="streak-info">
                        <span className="streak-label">
                            CURRENT STREAK
                        </span>

                        <h2>
                            {streak} {streak === 1 ? 'Day' : 'Days'}
                        </h2>

                        <p>
                            {streak > 0
                                ? 'Great work! Keep solving questions every day.'
                                : 'Solve at least one question today to start your streak.'}
                        </p>
                    </div>

                    <div className="streak-highlight">
                        <span>Consistency is the key</span>
                        <strong>Keep going!</strong>
                    </div>
                </section>

                {/* Equal-height dashboard panels */}
                <section className="dashboard-grid">
                    <div className="dashboard-panel">
                        <DueList questions={dueQuestions} />
                    </div>

                    <div className="dashboard-panel">
                        <TopicChart topics={topics} />
                    </div>
                </section>

                <section className="dashboard-bottom">
                    <DeadlineList companies={companies} />
                </section>

            </main>
        </div>
    )
}

export default Dashboard
