import React, { useId } from 'react';

const Campo = ({ label, type = 'text', className = '', id: customId, name, required, error, opciones, placeholder, ...inputProps }) => {
    const generatedId = useId();
    const fieldId = customId || name || generatedId;
    const errorId = `${fieldId}-error`;
    const props = {
        id: fieldId,
        name,
        ...(required !== undefined ? { required } : {}),
        ...(error ? { 'aria-invalid': 'true', 'aria-describedby': errorId } : {}),
        className: error ? 'is-invalid' : undefined,
        ...inputProps
    };

    return (
        <div className={`form-group ${className}`}>
            {label && <label htmlFor={fieldId} className="form-label">{label}</label>}
            {type === 'select' ? (
                <select {...props} className={`form-select ${error ? 'is-invalid' : ''}`}>
                    <option value="">{placeholder || 'Selecciona una opción'}</option>
                    {(opciones || []).map((opcion) => (
                        <option key={opcion} value={opcion}>{opcion}</option>
                    ))}
                </select>
            ) : (
                <input type={type} placeholder={placeholder} {...props} />
            )}
            {error && <div id={errorId} className="invalid-feedback campo-error">{error}</div>}
        </div>
    );
};

export default Campo;
