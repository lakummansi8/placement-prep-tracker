
import { useState } from 'react'
import HintSteps from './HintSteps'

const HintButton = ({
    questionTitle,
    topic,
    studentTried = '',
    problemDescription = '',
    onSave
}) => {
    const [showHints, setShowHints] = useState(false)

    return (
        <div>
            {!showHints ? (
                <button
                    type="button"
                    onClick={() => setShowHints(true)}
                    style={{
                        padding: '9px 15px',
                        border: '1px solid rgba(196, 181, 253, 0.4)',
                        borderRadius: '8px',
                        background: 'rgba(196, 181, 253, 0.12)',
                        color: '#c4b5fd',
                        fontWeight: '600',
                        cursor: 'pointer'
                    }}
                >
                    Get AI Hint
                </button>
            ) : (
                <HintSteps
                    questionTitle={questionTitle}
                    topic={topic}
                    studentTried={studentTried}
                    problemDescription={problemDescription}
                    onSave={onSave}
                    onCancel={() => setShowHints(false)}
                />
            )}
        </div>
    )
}

export default HintButton
