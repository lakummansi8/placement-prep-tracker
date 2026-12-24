
import { useEffect, useState } from 'react'

const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function AnswerTimer({ resetKey, onTimeChange }) {
    const [seconds, setSeconds] = useState(0)
    const [running, setRunning] = useState(false)

    useEffect(() => {
        setSeconds(0)
        setRunning(false)
    }, [resetKey])

    useEffect(() => {
        onTimeChange?.(seconds)
    }, [seconds, onTimeChange])

    useEffect(() => {
        if (!running) return

        const interval = setInterval(() => {
            setSeconds(previous => previous + 1)
        }, 1000)

        return () => clearInterval(interval)
    }, [running])

    const buttonStyle = {
        padding: '7px 12px',
        borderRadius: '8px',
        border: '1px solid rgba(184,160,232,0.3)',
        background: 'rgba(184,160,232,0.1)',
        color: '#D8C8F2',
        cursor: 'pointer',
        fontSize: '12px',
        fontWeight: '600'
    }

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '15px',
            borderRadius: '12px',
            background: 'rgba(145,190,235,0.07)',
            border: '1px solid rgba(145,190,235,0.2)'
        }}>
            <div>
                <p style={{
                    margin: '0 0 5px',
                    color: '#BDB0D0',
                    fontSize: '11px',
                    fontWeight: '600',
                    letterSpacing: '0.7px'
                }}>
                    ANSWER TIMER
                </p>

                <strong style={{
                    color: '#91BEEB',
                    fontSize: '25px',
                    fontVariantNumeric: 'tabular-nums'
                }}>
                    {formatTime(seconds)}
                </strong>
            </div>

            <div style={{
                display: 'flex',
                gap: '8px'
            }}>
                <button
                    type="button"
                    onClick={() => setRunning(previous => !previous)}
                    style={{
                        ...buttonStyle,
                        background: running
                            ? 'rgba(244,198,106,0.12)'
                            : 'rgba(168,216,203,0.12)',
                        color: running ? '#F4C66A' : '#A8D8CB',
                        borderColor: running
                            ? 'rgba(244,198,106,0.3)'
                            : 'rgba(168,216,203,0.3)'
                    }}
                >
                    {running ? 'Pause' : 'Start'}
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setRunning(false)
                        setSeconds(0)
                    }}
                    style={buttonStyle}
                >
                    Reset
                </button>
            </div>
        </div>
    )
}

export default AnswerTimer
