import "./Button.css";

export default function Button({
    children,
    variant = "primary",
    type = "button",
    onClick,
    disabled = false,
    width = "auto"
}) {

    return (
        <button
            className={`button button--${variant}`}
            type={type}
            onClick={onClick}
            disabled={disabled}
            style={{ width: width }}
        >
            {children}
        </button>
    )
}