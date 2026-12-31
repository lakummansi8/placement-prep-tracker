import { BarChart3 } from 'lucide-react'

const TopReasonBar = ({ reason, count }) => {

    if (!reason || count === 0) {
        return null
    }

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                padding: '18px 20px',
                background: 'rgba(213,165,203,0.08)',
                border: '1px solid rgba(213,165,203,0.22)',
                borderRadius: '14px'
            }}
        >

            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                }}
            >

                <BarChart3
                    size={20}
                    color="#D5A5CB"
                    strokeWidth={2}
                />

                <h3 style={{
                    color: '#D5A5CB',
                    fontSize: '15px',
                    fontWeight: '600',
                    margin: 0
                }}>
                    Most Common Rejection Reason
                </h3>

            </div>

            <p style={{
                color: '#F1ECF8',
                fontSize: '14px',
                lineHeight: '1.6',
                margin: 0,
                overflowWrap: 'anywhere'
            }}>
                {reason}
            </p>

            <p style={{
                color: '#AFA4BE',
                fontSize: '12px',
                margin: 0
            }}>
                This reason appears in {count} {count === 1 ? 'lesson card' : 'lesson cards'}.
            </p>

        </div>
    )
}

export default TopReasonBar