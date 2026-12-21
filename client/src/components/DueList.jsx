
import { Link } from 'react-router-dom'

const DueList = ({ questions = [] }) => {
    return (
        <div style={{
            background: '#30283F',
            padding: '22px',
            borderRadius: '15px',
            border: '1px solid rgba(184,160,232,0.15)'
        }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap'
            }}>
                <h3 style={{ color: '#E9E1F2', margin: 0 }}>
                    Due for Revision
                </h3>

                <Link to="/revise-today" style={{
                    color: '#B8A0E8',
                    fontSize: '12px',
                    textDecoration: 'none'
                }}>
                    View all
                </Link>
            </div>

            {questions.length === 0 ? (
                <p style={{
                    color: '#A99CB8',
                    fontSize: '13px',
                    marginTop: '22px'
                }}>
                    No questions are due for revision. Great work!
                </p>
            ) : (
                <div style={{ marginTop: '18px' }}>
                    {questions.slice(0, 5).map((question) => (
                        <div
                            key={question._id || question.id || question.title}
                            style={{
                                padding: '13px 0',
                                borderBottom: '1px solid rgba(184,160,232,0.12)'
                            }}
                        >
                            <p style={{
                                color: '#E9E1F2',
                                fontSize: '14px',
                                margin: '0 0 7px',
                                fontWeight: '600'
                            }}>
                                {question.title}
                            </p>

                            <div style={{
                                display: 'flex',
                                gap: '12px',
                                flexWrap: 'wrap'
                            }}>
                                <span style={{
                                    color: '#B8A0E8',
                                    fontSize: '12px'
                                }}>
                                    {question.topic || 'General'}
                                </span>

                                <span style={{
                                    color: '#A8D8CB',
                                    fontSize: '12px'
                                }}>
                                    {question.difficulty || 'Not specified'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default DueList
