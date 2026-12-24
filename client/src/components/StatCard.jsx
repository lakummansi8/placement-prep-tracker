
const StatCard = ({ title, count, color, description }) => {
    return (
        <div
            className="aurora-stat-card"
            style={{
                background: '#30283F',
                border: '1px solid rgba(184,160,232,0.15)',
                borderRadius: '15px',
                padding: '22px',
                minWidth: 0,
                boxShadow: '0 8px 25px rgba(0,0,0,0.12)',
                '--card-accent': color
            }}
        >
            <p style={{
                color: '#C5B9D0',
                fontSize: '13px',
                margin: '0 0 12px'
            }}>
                {title}
            </p>

            <h2 style={{
                color: color,
                fontSize: '32px',
                margin: '0 0 8px'
            }}>
                {count}
            </h2>

            <p style={{
                color: '#A99CB8',
                fontSize: '12px',
                margin: 0
            }}>
                {description}
            </p>
        </div>
    )
}

export default StatCard
