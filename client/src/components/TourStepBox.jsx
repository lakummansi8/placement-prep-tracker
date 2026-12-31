
import { ArrowLeft, ArrowRight, X } from 'lucide-react'

const TourStepBox = ({
    step,
    totalSteps,
    title,
    description,
    onNext,
    onPrevious,
    onSkip,
    onFinish
}) => {
    const isLastStep = step === totalSteps

    const buttonStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '11px 18px',
        borderRadius: '10px',
        fontSize: '14px',
        fontWeight: 600,
        cursor: 'pointer'
    }

    return (
        <div style={{
            width: '100%',
            boxSizing: 'border-box',
            background: '#211B32',
            border: '1px solid rgba(184,160,232,0.35)',
            borderRadius: '20px',
            padding: '28px',
            color: '#F0EAF7',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '24px'
            }}>
                <span style={{
                    color: '#B8A0E8',
                    fontSize: '15px',
                    fontWeight: 700
                }}>
                    Welcome Tour
                </span>

                <button
                    type="button"
                    onClick={onSkip}
                    aria-label="Close welcome tour"
                    style={{
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(184,160,232,0.3)',
                        color: '#F0EAF7',
                        borderRadius: '9px',
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                    }}
                >
                    <X size={18} />
                </button>
            </div>

            <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '24px'
            }}>
                {Array.from({ length: totalSteps }).map((_, index) => (
                    <div
                        key={index}
                        style={{
                            height: '6px',
                            flex: 1,
                            borderRadius: '10px',
                            background: index < step
                                ? '#B8A0E8'
                                : 'rgba(255,255,255,0.15)'
                        }}
                    />
                ))}
            </div>

            <p style={{
                color: '#A8D8CB',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1.5px',
                marginBottom: '10px'
            }}>
                STEP {step} OF {totalSteps}
            </p>

            <h2 style={{
                fontSize: '25px',
                fontWeight: 700,
                color: '#FFFFFF',
                margin: '0 0 14px'
            }}>
                {title}
            </h2>

            <p style={{
                color: '#C9C1D5',
                fontSize: '14px',
                lineHeight: 1.8,
                margin: '0 0 30px'
            }}>
                {description}
            </p>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap'
            }}>
                <button
                    type="button"
                    onClick={onPrevious}
                    disabled={step === 1}
                    style={{
                        ...buttonStyle,
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        color: '#E5DFF0',
                        opacity: step === 1 ? 0.4 : 1,
                        cursor: step === 1 ? 'not-allowed' : 'pointer'
                    }}
                >
                    <ArrowLeft size={16} />
                    Previous
                </button>

                {isLastStep ? (
                    <button
                        type="button"
                        onClick={onFinish}
                        style={{
                            ...buttonStyle,
                            background: '#B8A0E8',
                            border: 'none',
                            color: '#211B32'
                        }}
                    >
                        Finish
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={onNext}
                        style={{
                            ...buttonStyle,
                            background: '#B8A0E8',
                            border: 'none',
                            color: '#211B32'
                        }}
                    >
                        Next
                        <ArrowRight size={16} />
                    </button>
                )}
            </div>
        </div>
    )
}

export default TourStepBox
