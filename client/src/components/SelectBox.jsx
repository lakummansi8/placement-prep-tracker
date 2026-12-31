
import { useEffect, useRef } from 'react'

const SelectBox = ({
    checked = false,
    indeterminate = false,
    onChange,
    label = 'Select question',
    disabled = false
}) => {
    const checkboxRef = useRef(null)

    useEffect(() => {
        if (checkboxRef.current) {
            checkboxRef.current.indeterminate = indeterminate
        }
    }, [indeterminate])

    return (
        <input
            ref={checkboxRef}
            type="checkbox"
            checked={checked}
            onChange={event => onChange?.(event.target.checked)}
            aria-label={label}
            title={label}
            disabled={disabled}
            style={{
                width: '18px',
                height: '18px',
                minWidth: '18px',
                accentColor: '#B8A0E8',
                cursor: disabled ? 'not-allowed' : 'pointer',
                margin: 0,
                opacity: disabled ? 0.5 : 1
            }}
        />
    )
}

export default SelectBox
