
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../api/axios'
import Navbar from '../components/Navbar'

const AddQuestion = () => {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        title: '',
        link: '',
        topic: '',
        difficulty: '',
        notes: '',
        problemDescription: ''
    })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (
            !formData.title.trim() ||
            !formData.link.trim() ||
            !formData.topic.trim() ||
            !formData.difficulty
        ) {
            setError('Please fill all required fields.')
            return
        }

        try {
            setLoading(true)

            await API.post('/questions', {
                title: formData.title.trim(),
                link: formData.link.trim(),
                topic: formData.topic.trim(),
                difficulty: formData.difficulty,
                notes: formData.notes.trim(),
                problemDescription: formData.problemDescription.trim()
            })

            navigate('/questions')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to save question. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const inputStyle = {
        width: '100%',
        padding: '13px 14px',
        boxSizing: 'border-box',
        background: '#30283F',
        color: '#F1ECF8',
        border: '1px solid rgba(184,160,232,0.25)',
        borderRadius: '10px',
        fontSize: '14px',
        outline: 'none'
    }

    const labelStyle = {
        display: 'block',
        color: '#D8CDE8',
        fontSize: '14px',
        fontWeight: '600',
        marginBottom: '9px'
    }

    return (
        <>
            <Navbar />

            <div style={{
                padding: '35px',
                maxWidth: '850px',
                margin: '0 auto',
                color: '#F1ECF8'
            }}>
                <h1 style={{
                    fontSize: '28px',
                    marginBottom: '8px'
                }}>
                    Add New Question
                </h1>

                <p style={{
                    color: '#B9ADC9',
                    marginBottom: '28px'
                }}>
                    Save a coding question to track your placement preparation.
                </p>

                <div style={{
                    background: '#251F33',
                    border: '1px solid rgba(184,160,232,0.18)',
                    borderRadius: '16px',
                    padding: '28px'
                }}>
                    <form
                        onSubmit={handleSubmit}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '22px'
                        }}
                    >
                        <div>
                            <label style={labelStyle}>
                                Question Title *
                            </label>

                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Example: Two Sum"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>
                                Question Link *
                            </label>

                            <input
                                type="url"
                                name="link"
                                value={formData.link}
                                onChange={handleChange}
                                placeholder="https://leetcode.com/problems/two-sum/"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>
                                Topic *
                            </label>

                            <input
                                type="text"
                                name="topic"
                                value={formData.topic}
                                onChange={handleChange}
                                placeholder="Example: Arrays, Strings, Sorting"
                                style={inputStyle}
                                required
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>
                                Difficulty *
                            </label>

                            <select
                                name="difficulty"
                                value={formData.difficulty}
                                onChange={handleChange}
                                style={{
                                    ...inputStyle,
                                    cursor: 'pointer'
                                }}
                                required
                            >
                                <option value="">Select difficulty</option>
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>

                        <div>
                            <label style={labelStyle}>
                                Problem Description
                            </label>

                            <textarea
                                name="problemDescription"
                                value={formData.problemDescription}
                                onChange={handleChange}
                                placeholder="Paste the complete coding problem statement here..."
                                rows="8"
                                maxLength={10000}
                                style={{
                                    ...inputStyle,
                                    resize: 'vertical',
                                    fontFamily: 'inherit',
                                    lineHeight: '1.6'
                                }}
                            />

                            <p style={{
                                color: '#A99BBE',
                                fontSize: '12px',
                                marginTop: '7px'
                            }}>
                                Paste the problem statement so AI Hint can understand the actual question.
                            </p>
                        </div>

                        <div>
                            <label style={labelStyle}>
                                Notes
                            </label>

                            <textarea
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                placeholder="Write your approach, solution or important points..."
                                rows="5"
                                style={{
                                    ...inputStyle,
                                    resize: 'vertical',
                                    fontFamily: 'inherit',
                                    lineHeight: '1.6'
                                }}
                            />
                        </div>

                        {error && (
                            <div style={{
                                padding: '12px 15px',
                                background: 'rgba(213,165,203,0.10)',
                                border: '1px solid rgba(213,165,203,0.3)',
                                borderRadius: '9px',
                                color: '#D5A5CB',
                                fontSize: '14px'
                            }}>
                                {error}
                            </div>
                        )}

                        <div style={{
                            display: 'flex',
                            gap: '12px',
                            flexWrap: 'wrap'
                        }}>
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    flex: '1',
                                    minWidth: '150px',
                                    padding: '14px',
                                    background: loading
                                        ? '#77678F'
                                        : 'linear-gradient(135deg, #B8A0E8, #D5A5CB)',
                                    color: '#211B32',
                                    border: 'none',
                                    borderRadius: '10px',
                                    fontSize: '15px',
                                    fontWeight: '700',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Saving...' : 'Save Question'}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/questions')}
                                disabled={loading}
                                style={{
                                    padding: '14px 22px',
                                    background: 'rgba(255,255,255,0.06)',
                                    color: '#D8CDE8',
                                    border: '1px solid rgba(184,160,232,0.25)',
                                    borderRadius: '10px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: loading ? 'not-allowed' : 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}

export default AddQuestion
