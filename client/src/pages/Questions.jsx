
import { useEffect, useState } from 'react'

import API from '../api/axios'

import Navbar from '../components/Navbar'
import FilterBar from '../components/FilterBar'
import QuestionRow from '../components/QuestionRow'

const Questions = () => {

    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedTopic, setSelectedTopic] = useState('')
    const [selectedDifficulty, setSelectedDifficulty] = useState('')

    // Fetch all questions from backend
    useEffect(() => {

        const fetchQuestions = async () => {

            try {
                setLoading(true)
                setError('')

                const response = await API.get('/questions')

                const data = response.data

                const questionList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.questions)
                        ? data.questions
                        : Array.isArray(data.data)
                            ? data.data
                            : []

                setQuestions(questionList)

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    'Unable to load questions. Please try again.'
                )

            } finally {
                setLoading(false)
            }
        }

        fetchQuestions()

    }, [])

    // Get all unique topics
    const topics = [
        ...new Set(
            questions
                .map((question) => question.topic)
                .filter(Boolean)
        )
    ]

    // Filter questions
    const filteredQuestions = questions.filter((question) => {

        const topicMatch = selectedTopic
            ? question.topic === selectedTopic
            : true

        const difficultyMatch = selectedDifficulty
            ? question.difficulty?.toLowerCase() === selectedDifficulty
            : true

        return topicMatch && difficultyMatch
    })

    // Clear filters
    const clearFilters = () => {
        setSelectedTopic('')
        setSelectedDifficulty('')
    }

    return (

        <div className="aurora-dashboard">

            <Navbar />

            <main className="dashboard-content">

                {/* Page Heading */}
                <div className="dashboard-welcome">

                    <div>
                        <p className="dashboard-eyebrow">
                            YOUR CODING LIBRARY
                        </p>

                        <h1>My Questions</h1>

                        <p>
                            Manage, organize and review all your solved
                            coding questions in one place.
                        </p>
                    </div>

                </div>

                {/* Total Questions */}
                <div style={{
                    padding: '22px',
                    marginBottom: '25px',
                    background: 'linear-gradient(135deg, rgba(184,160,232,0.18), rgba(213,165,203,0.10))',
                    border: '1px solid rgba(184,160,232,0.25)',
                    borderRadius: '16px',
                    boxShadow: '0 0 25px rgba(184,160,232,0.08)'
                }}>

                    <p style={{
                        color: '#C5B9D0',
                        fontSize: '14px',
                        margin: '0 0 8px'
                    }}>
                        Total Questions
                    </p>

                    <h2 style={{
                        color: '#B8A0E8',
                        fontSize: '32px',
                        margin: 0
                    }}>
                        {questions.length}
                    </h2>

                </div>

                {/* Filters */}
                <FilterBar
                    topics={topics}
                    selectedTopic={selectedTopic}
                    selectedDifficulty={selectedDifficulty}
                    onTopicChange={setSelectedTopic}
                    onDifficultyChange={setSelectedDifficulty}
                    onClear={clearFilters}
                />

                {/* Question List */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px'
                }}>

                    {loading ? (

                        <div className="empty-state aurora-panel">
                            <p>Loading your questions...</p>
                        </div>

                    ) : error ? (

                        <div className="dashboard-error">
                            <span>{error}</span>

                            <button
                                onClick={() => window.location.reload()}
                            >
                                Try Again
                            </button>
                        </div>

                    ) : questions.length === 0 ? (

                        <div className="aurora-panel empty-state">
                            <div className="empty-icon">+</div>

                            <p>No questions yet</p>

                            <span>
                                Start adding coding questions to track your preparation.
                            </span>
                        </div>

                    ) : filteredQuestions.length === 0 ? (

                        <div className="aurora-panel empty-state">
                            <p>No questions found</p>

                            <span>
                                Try changing or clearing your selected filters.
                            </span>
                        </div>

                    ) : (

                        filteredQuestions.map((question) => (

                            <QuestionRow
                                key={question._id}
                                question={question}
                            />

                        ))

                    )}

                </div>

                {!loading && !error && questions.length > 0 && (
                    <p style={{
                        color: '#AFA4BE',
                        fontSize: '13px',
                        marginTop: '20px',
                        textAlign: 'right'
                    }}>
                        Showing {filteredQuestions.length} of {questions.length} questions
                    </p>
                )}

            </main>

        </div>
    )
}

export default Questions
