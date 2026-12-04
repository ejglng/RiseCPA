import "./FormMessage.css";

export default function FormMessage({
    children,
    variant = "error",
    icon,
    width = "100%",
    fontSize = "14px"
}) {

    if (!children) {
        return null;
    }

    return (
        <div
            className={`form-message form-message--${variant}`}
            style={{ width: width, fontSize: fontSize }}
            role={variant === "error" ? "alert" : "status"}
        >
            {icon && (
                <img
                    className="form-message__icon"
                    src={icon}
                    alt=""
                />
            )}

            <span className="form-message__text">
                {children}
            </span>
        </div>
    )
}