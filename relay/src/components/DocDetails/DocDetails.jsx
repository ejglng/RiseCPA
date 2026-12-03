
import "./DocDetails.css";

export default function DocDetails({
    title,
    fileName,
    fileIcon,
    versionTag,
    categoryTag,
    desc,
    details = [],
    onClose,
    onOpenFile,
    isOpening = false,
    fileError = ""
}) {
    return (
        <div className="doc-details">

            {/* Header */}
            <p className="doc-details__header">
                Document details
            </p>

            <button
                type="button"
                className="doc-details__close-btn"
                onClick={onClose}
                aria-label="Close document details"
            >
                X
            </button>

            {/* Document overview */}
            <div className="doc-details__overview">

                <img
                    className="file-icon"
                    src={fileIcon}
                    alt=""
                />

                <p className="doc-details__title">
                    {title}
                </p>

                <p className="doc-details__file-name">
                    {fileName}
                </p>

                <div className="doc-details__tag">

                    <div className="doc-details__version-tag">
                        {versionTag}
                    </div>

                    <div className="doc-details__category-tag">
                        {categoryTag}
                    </div>

                </div>

                <p className="doc-details__desc">
                    {desc}
                </p>

            </div>

            {/* Open the published file */}
            <button
                type="button"
                className="doc-details__open-btn"
                onClick={onOpenFile}
                disabled={!onOpenFile || isOpening}
            >

                <img
                    className="doc-details__open-btn-icon"
                    src="/download.svg"
                    alt=""
                />

                <span>
                    {isOpening ? "Opening..." : "Open File"}
                </span>

            </button>

            {fileError && (
                <p
                    className="doc-details__file-error"
                    role="alert"
                >
                    {fileError}
                </p>
            )}

            {/* Document metadata */}
            <div className="doc-details__details">

                {details.map(({ label, value }) => (

                    <div
                        className="doc-details__details-row"
                        key={label}
                    >

                        <span className="doc-details__details-label">
                            {label}:{" "}
                        </span>

                        <span className="doc-details__details-value">
                            {value}
                        </span>

                    </div>

                ))}

            </div>

        </div>
    );
}
