import "./TextLink.css";

export default function TextLink({
    children,
    href = "#",
    variant = "primary",
    fontSize = "14px",
    fontWeight = "400",
    icon
}) {

    return (
        <a
            className={`text-link text-link--${variant}`}
            href={href}
            style={{ fontSize: fontSize, fontWeight: fontWeight }}
        >
            {children}

            {icon && (
                <img
                    className="text-link__icon"
                    src={icon}
                    alt=""
                />
            )}
        </a>
    )
}