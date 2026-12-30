
import { useEffect, useState } from 'react'

const TOTAL_SECONDS = 180

const SpeakTimer = ({ onTimeUpdate, onLimitReached, autoStart = false }) => {
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(autoStart)

  useEffect(() => {
    setIsRunning(autoStart)
  }, [autoStart])

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setSeconds((previous) => {
        const next = Math.min(previous + 1, TOTAL_SECONDS)
        onTimeUpdate?.(next)

        if (next >= TOTAL_SECONDS) {
          setIsRunning(false)
        }

        return next
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, onTimeUpdate])

  useEffect(() => {
    if (seconds >= TOTAL_SECONDS) {
      setIsRunning(false)
      onLimitReached?.()
    }
  }, [seconds, onLimitReached])

  const remaining = TOTAL_SECONDS - seconds
  const minutes = Math.floor(seconds / 60)
  const displaySeconds = seconds % 60
  const progress = (seconds / TOTAL_SECONDS) * 100

  const timeColor =
    remaining <= 30
      ? '#F2A6A6'
      : remaining <= 60
        ? '#E9C58C'
        : '#D5A5CB'

  return (
    <div
      style={{
        width: '230px',
        maxWidth: '100%',
        padding: '8px 4px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          color: '#B8A0E8',
          fontSize: '12px',
          fontWeight: 700,
          letterSpacing: '1.2px',
          marginBottom: '12px',
        }}
      >
        SPEAKING TIME
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '8px',
          marginBottom: '8px',
        }}
      >
        <span
          style={{
            fontSize: '38px',
            lineHeight: 1.2,
            fontWeight: 800,
            fontVariantNumeric: 'tabular-nums',
            color: timeColor,
          }}
        >
          {String(minutes).padStart(2, '0')}:
          {String(displaySeconds).padStart(2, '0')}
        </span>

        <span
          style={{
            color: '#AFA3C2',
            fontSize: '12px',
          }}
        >
          / 03:00
        </span>
      </div>

      <div
        style={{
          height: '6px',
          width: '100%',
          background: 'rgba(184,160,232,0.16)',
          borderRadius: '10px',
          overflow: 'hidden',
          marginBottom: '10px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: timeColor,
            borderRadius: '10px',
            transition: 'width 0.3s ease',
          }}
        />
      </div>

      <div
        style={{
          color: '#AFA3C2',
          fontSize: '12px',
        }}
      >
        {isRunning
          ? `${remaining} seconds remaining`
          : seconds >= TOTAL_SECONDS
            ? 'Time is up!'
            : seconds > 0
              ? 'Timer paused'
              : 'Starts when you begin speaking'}
      </div>
    </div>
  )
}

export default SpeakTimer
