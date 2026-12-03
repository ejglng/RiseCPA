
import "./SelectField.css";

export default function SelectField({
    id,
    label,
    placeholder,
    options = [],
    value,
    onChange
}) {
    return (
        <div className="select-field">

            <label
                htmlFor={id}
                className="select-field__label"
            >
                {label}
            </label>

            <select
                id={id}
                className="select-field__input"
                value={value}
                defaultValue={value === undefined ? "" : undefined}
                onChange={onChange}
            >
                <option value="">
                    {placeholder}
                </option>

                {options.map(option => (
                    <option
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </option>
                ))}
            </select>

        </div>
    );
}
