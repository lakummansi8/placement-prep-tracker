
const QuestionForm = ({
    formData,
    onChange,
    onSubmit,
    loading,
    error,
    submitLabel = 'Save Question',
    onCancel
}) => {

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
        <form
            onSubmit={onSubmit}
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
                    onChange={onChange}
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
                    onChange={onChange}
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
                    onChange={onChange}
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
                    onChange={onChange}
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
                    Notes
                </label>

                <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={onChange}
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
                    {loading ? 'Saving...' : submitLabel}
                </button>

                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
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
                )}

            </div>

        </form>
    )
}

export default QuestionForm
