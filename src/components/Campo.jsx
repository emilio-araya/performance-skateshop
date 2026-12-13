import React, { useId } from 'react';

const Campo = ({ label, type = 'text', className = '', id: customId, name, required, error, ...inputProps }) => {
    const generatedId = useId();
    const fieldId = customId || name || generatedId;

    return (
        <div className={`form-group ${className}`}>
            {label && <label htmlFor={fieldId}>{label}</label>}
            <input 
                id={fieldId} 
                name={name} 
                type={type} 
                aria-invalid={error ? 'true' : undefined}
                {...(required !== undefined ? { required } : {})}
                {...inputProps} 
            />
            {error && (
                <small className="field-error" style={{ color: '#ff4a57', display: 'block', marginTop: '4px', fontSize: '0.85rem' }}>
                    {error}
                </small>
            )}
        </div>
    );
};

export default Campo;