import "./button.css";

function Button({
    varient = "primary",
    size = "medium",
    onClick = () => {},
    ...props
}) {
    return (
        <button
            onClick={onClick}
            className={`button button__${varient} button__${size}`}
            {...props}
        >
            {children}
        </button>
    );
}

export default Button;
