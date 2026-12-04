import "./Breadcrumb.css";

export default function Breadcrumb({
    items = [],
    separator = "/",
    fontSize = "18px"
}) {

    return (
        <nav
            className="breadcrumb"
            aria-label="Breadcrumb"
            style={{ fontSize: fontSize }}
        >

            {items.map((item, index) => (

                <span
                    className="breadcrumb__item"
                    key={index}
                >

                    {index > 0 && (
                        <span
                            className="breadcrumb__separator"
                            aria-hidden="true"
                        >
                            {separator}
                        </span>
                    )}

                    {index === items.length - 1 ? (

                        <span
                            className="breadcrumb__current"
                            aria-current="page"
                        >
                            {item.label}
                        </span>

                    ) : (

                        <a
                            className="breadcrumb__link"
                            href={item.href}
                        >
                            {item.label}
                        </a>
                    )}
                </span>
            ))}
        </nav>
    )
}