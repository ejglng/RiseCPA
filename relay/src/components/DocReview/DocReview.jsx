
import Link from "next/link";
import "./DocReview.css";

export default function DocReview({
    title,
    status,
    fileIcon,
    href,
    action = "Review"
}) {

    const content = (
        <>
            <img
                src={fileIcon}
                className="file-icon"
                alt=""
            />

            <p className="doc-review__title">
                {title}
            </p>

            <p className="doc-review__status">
                {status}
            </p>

            <p className="doc-review__review-link">
                {action} {">>"}
            </p>
        </>
    );

    if (href) {
        return (
            <Link
                href={href}
                className="doc-review doc-review--link"
            >
                {content}
            </Link>
        );
    }

    return (
        <div className="doc-review">
            {content}
        </div>
    );
}
