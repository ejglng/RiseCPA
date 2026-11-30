import "./SelectField.css";

export default function SelectField({ id, label, placeholder, options }) {
    return (
        <div className='select-field'>
            <label
                htmlFor={id}
                className='select-field__label'
            >
                {label}
            </label>

            <select
                id={id}
                className='select-field__input'
                defaultValue=''
            >
                <option value=''>{placeholder}</option>

                {options.map((option) => (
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
