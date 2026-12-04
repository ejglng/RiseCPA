import "./Input.css";

export default function Input({
    type = "text",
    label,
    placeholder,
    name,
    value,
    onChange,
    error,
    disabled = false,
    required = false,
    width = "100%"
}) {

    return (
        <div className="input-field" style={{ width: width }}>

            {label && (
                <label className="input-field__label" htmlFor={name}>
                    {label}
                </label>
            )}

            <input
                className={`input-field__input ${error ? "input-field__input--error" : ""}`}
                id={name}
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                disabled={disabled}
                required={required}
            />

            {error && (
                <p className="input-field__error">
                    {error}
                </p>
            )}

        </div>
    )
}