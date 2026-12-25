
const PasswordStrengthBar = ({ password = '' }) => {
    const getStrength = () => {
        if (!password) return 0

        let score = 0

        if (password.length >= 8) score++
        if (/[A-Z]/.test(password)) score++
        if (/[a-z]/.test(password)) score++
        if (/[0-9]/.test(password)) score++
        if (/[^A-Za-z0-9]/.test(password)) score++

        return score
    }

    const strength = getStrength()

    const labels = [
        'Very weak',
        'Very weak',
        'Weak',
        'Medium',
        'Strong',
        'Very strong'
    ]

    const colors = [
        '#64748b',
        '#fb7185',
        '#fb7185',
        '#fbbf24',
        '#34d399',
        '#6ee7b7'
    ]

    return (
        <div style={{ marginTop: '8px', marginBottom: '12px' }}>
            <div style={{
                display: 'flex',
                gap: '5px',
                marginBottom: '6px'
            }}>
                {[1, 2, 3, 4, 5].map((bar) => (
                    <div
                        key={bar}
                        style={{
                            height: '5px',
                            flex: 1,
                            borderRadius: '5px',
                            background: strength >= bar
                                ? colors[strength]
                                : 'rgba(255,255,255,0.15)'
                        }}
                    />
                ))}
            </div>

            {password && (
                <p style={{
                    margin: 0,
                    fontSize: '12px',
                    color: colors[strength]
                }}>
                    Password strength: {labels[strength]}
                </p>
            )}
        </div>
    )
}

export default PasswordStrengthBar
