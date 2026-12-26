const FeedbackCard = ({ feedback }) => {
    if (!feedback) return null

    return (
        <div style={{
            padding: '20px',
            borderRadius: '14px',
            background: 'rgba(196, 181, 253, 0.08)',
            border: '1px solid rgba(196, 181, 253, 0.2)',
            color: '#f5f3ff'
        }}>
            <h3 style={{ marginTop: 0 }}>
                Interview Feedback
            </h3>

            <div style={{
                fontSize: '28px',
                fontWeight: '700',
                color: '#c4b5fd'
            }}>
                {feedback.score}/10
            </div>

            <p>
                <strong>Good point:</strong>
                <br />
                {feedback.goodPoint}
            </p>

            <p>
                <strong>How to improve:</strong>
                <br />
                {feedback.improve}
            </p>

            <div style={{
                marginTop: '16px',
                padding: '12px',
                borderRadius: '10px',
                background: 'rgba(196, 181, 253, 0.08)'
            }}>
                <strong>Next question</strong>
                <p>{feedback.nextQuestion}</p>
            </div>
        </div>
    )
}

export default FeedbackCard