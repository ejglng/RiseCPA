
import FileIcon from "./FileIcon";

export default function DocumentDetails({
    doc,
    mode = "review",
    notes,
    onNotesChange,
    viewingTag,
    onViewingTagChange,
    onAction,
    loading = false,
    busy = false,
    error = ""
}) {

    const isReview = mode === "review";

    if (loading || !doc) {

        return (
            <aside
                className="dm-details"
                aria-label="Document details"
            >
                <h2>Document Details</h2>

                <p>
                    {loading
                        ? "Loading document details..."
                        : "Select a document to see its details."}
                </p>

                {error && (
                    <p role="alert" style={{ color: "#b42318" }}>
                        {error}
                    </p>
                )}

            </aside>
        );
    }

    const fields = [
        ["Department", doc.department],
        ["Document Location", doc.location],
        ["Uploaded By", doc.uploadedBy],
        ["Date Submitted", doc.submitted],
        ["Version", doc.version]
    ];

    return (
        <aside
            className="dm-details"
            aria-label="Document details"
        >

            <h2>Document Details</h2>

            <div className="dm-details__file">

                <FileIcon
                    type={doc.type}
                    size={32}
                />

                <span>
                    {doc.fileName || doc.name}
                </span>

            </div>

            <dl className="dm-details__fields">

                {fields.map(([label, value]) => (

                    <div key={label}>

                        <dt>{label}</dt>

                        <dd>{value || "—"}</dd>

                    </div>

                ))}

            </dl>

            {!isReview && (

                <>
                    <label
                        className="dm-details__label"
                        htmlFor="viewing-permission"
                    >
                        Viewing Permission
                    </label>

                    <select
                        id="viewing-permission"
                        className="pd-select"
                        value={viewingTag}
                        disabled={busy}
                        onChange={event =>
                            onViewingTagChange(event.target.value)
                        }
                    >

                        <option value="">
                            Select viewing permission
                        </option>

                        <option value="all_staff">
                            All Staff
                        </option>

                        <option value="managers_partners">
                            Managers & Partners
                        </option>

                        <option value="partners_only">
                            Partners Only
                        </option>

                    </select>
                </>

            )}

            {(isReview || doc.changeType === "minor") && (

                <>
                    <label
                        className="dm-details__label"
                        htmlFor="review-notes"
                    >
                        Review Notes
                    </label>

                    <textarea
                        id="review-notes"
                        className="dm-details__notes"
                        placeholder="Add feedback or explain requested changes..."
                        value={notes}
                        disabled={busy}
                        onChange={event =>
                            onNotesChange(event.target.value)
                        }
                    />
                </>

            )}

            {error && (
                <p role="alert" style={{ color: "#b42318" }}>
                    {error}
                </p>
            )}

            <div className="dm-details__actions">

                <button
                    className="dm-btn"
                    type="button"
                    disabled={busy || !doc.fileUrl}
                    onClick={() => onAction("preview")}
                >
                    Preview Document
                </button>

                {isReview ? (

                    <>
                        <button
                            className="dm-btn"
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                onAction("request-changes")
                            }
                        >
                            Request Changes
                        </button>

                        <button
                            className="dm-btn"
                            type="button"
                            disabled={busy}
                            onClick={() => onAction("reject")}
                        >
                            Reject
                        </button>

                        <button
                            className="dm-btn dm-btn--primary"
                            type="button"
                            disabled={busy || !doc.fileUrl}
                            onClick={() => onAction("approve")}
                        >
                            {busy ? "Processing..." : "Approve"}
                        </button>
                    </>

                ) : (

                    <>
                        {doc.changeType === "minor" && (

                            <button
                                className="dm-btn"
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                    onAction("send-back")
                                }
                            >
                                Send Back for Approval
                            </button>

                        )}

                        <button
                            className="dm-btn dm-btn--primary"
                            type="button"
                            disabled={
                                busy ||
                                !viewingTag ||
                                !doc.fileUrl
                            }
                            onClick={() => onAction("publish")}
                        >
                            {busy ? "Processing..." : "Publish"}
                        </button>
                    </>

                )}

            </div>

        </aside>
    );
}
