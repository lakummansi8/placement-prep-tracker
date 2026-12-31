import { Link } from 'react-router-dom'

const DueList = ({ questions = [] }) => {
    // Show only the first 5 questions on the dashboard
    const displayedQuestions = questions.slice(0, 5)

    return (
        <div className="aurora-panel">
            <div className="panel-heading">
                <div>
                    <span className="panel-eyebrow">
                        STAY CONSISTENT
                    </span>

                    <h3>Due for Revision</h3>
                </div>

                <Link to="/revise-today" className="panel-action">
                    View all →
                </Link>
            </div>

            {questions.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">✓</div>

                    <p>You're all caught up!</p>

                    <span>
                        No questions are due for revision right now.
                    </span>
                </div>
            ) : (
                <div className="due-list">
                    {displayedQuestions.map((question, index) => (
                        <div
                            className="due-item"
                            key={question._id || question.id || index}
                        >
                            <div className="due-number">
                                {String(index + 1).padStart(2, '0')}
                            </div>

                            <div className="due-info">
                                <h4>{question.title}</h4>

                                <div className="due-meta">
                                    <span>
                                        {question.topic || 'General'}
                                    </span>

                                    <span
                                        className={`difficulty-tag ${(question.difficulty || '').toLowerCase()}`}
                                    >
                                        {question.difficulty || 'Not specified'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default DueList