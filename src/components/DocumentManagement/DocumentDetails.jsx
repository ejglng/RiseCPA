import FileIcon from "./FileIcon";

export default function DocumentDetails({ doc, notes, onNotesChange, onAction }) {
    if (!doc) {
        return (
            <aside className="dm-details" aria-label="Document details">
                <h2>Document Details</h2>
                <p>Select a document to see its details.</p>
            </aside>
        );
    }

    const fileName = doc.type === "docx" ? `${doc.name}.docx` : doc.name;
    const fields = [
        ["Department", doc.department],
        ["Document Location", doc.location],
        ["Uploaded By", doc.uploadedBy],
        ["Date Submitted", doc.submitted],
        ["Version", doc.version],
    ];

    return (
        <aside className="dm-details" aria-label="Document details">
            <h2>Document Details</h2>

            <div className="dm-details__file">
                <FileIcon type={doc.type} size={32} />
                <span>{fileName}</span>
            </div>

            <dl className="dm-details__fields">
                {fields.map(([label, value]) => (
                    <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>

            <label className="dm-details__label" htmlFor="review-notes">Review Notes</label>
            <textarea
                id="review-notes"
                className="dm-details__notes"
                placeholder="Add feedback or explain requested changes..."
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
            />

            <div className="dm-details__actions">
                <button className="dm-btn" onClick={() => onAction("version-history")}>View Version History</button>
                <button className="dm-btn" onClick={() => onAction("preview")}>Preview Document</button>
                <button className="dm-btn" onClick={() => onAction("request-changes")}>Request Changes</button>
                <button className="dm-btn dm-btn--primary" onClick={() => onAction("approve")}>Approve</button>
            </div>
        </aside>
    );
}
