function Button({
    varient = "primary",
    size = "medium",
    click = () => {},
    ...props
}) {
    return (
        <button
            onClick={click}
            className={`button button__${varient} button__${size}`}
            {...props}
        >
            (children)
        </button>
    );
}

export default Button;
