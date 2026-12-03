"use client";

import { useState } from "react";
import AppLayout from "../../components/AppLayout/AppLayout";
import AccountSwitcher from "../../components/Workflow/AccountSwitcher";
import FileIcon from "../../components/Workflow/FileIcon";
import {
    useDocuments,
    useCurrentUser,
    approveDocument,
    requestChanges,
} from "../../lib/workflowStore";
import "../../components/Workflow/workflow.css";

function Detail({ doc, onDone }) {
    const [finalName, setFinalName] = useState(doc.finalName);
    const [version, setVersion] = useState(doc.version);
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");

    function approve() {
        const othersWaiting = doc.approvers.filter((a) => !a.signed).length > 1;
        approveDocument(doc.id, { finalName, version, comment });
        onDone(
            othersWaiting
                ? "Approved. Waiting for the other partner."
                : "Approved. It is on its way to the publish queue.",
        );
    }

    function send(reject) {
        if (!comment.trim())
            return setError(
                "A comment is required to request changes or reject.",
            );
        requestChanges(doc.id, comment, reject);
        onDone(
            reject
                ? "Rejected. The submitter can see your comment."
                : "Sent back for changes.",
        );
    }

    return (
        <section className='wf-card'>
            <div className='wf-file'>
                <FileIcon size={32} />
                <h2>{doc.title}</h2>
            </div>
            <p className='wf-meta'>
                Submitted by {doc.submittedBy} on {doc.submittedAt}
            </p>
            <dl className='wf-fields'>
                {[
                    ["Department", doc.department],
                    ["Category", doc.category],
                    ["Period", doc.period],
                    ["Suggested audience", doc.audience],
                    ["Change", doc.minor ? "Minor update" : "New document"],
                    ["Description", doc.description],
                ].map(([l, v]) => (
                    <div key={l}>
                        <dt>{l}</dt>
                        <dd>{v}</dd>
                    </div>
                ))}
            </dl>

            <div className='wf-inset'>
                <h3>Final name and location</h3>
                <p className='wf-meta'>{doc.location}</p>
                <div className='wf-grid'>
                    <div className='wf-field'>
                        <label htmlFor='finalName'>File name</label>
                        <input
                            id='finalName'
                            className='wf-input wf-mono'
                            value={finalName}
                            onChange={(e) => setFinalName(e.target.value)}
                        />
                        <small>Edit only if the generated name is wrong.</small>
                    </div>
                    <div className='wf-field'>
                        <label htmlFor='version'>Version</label>
                        <input
                            id='version'
                            className='wf-input'
                            value={version}
                            onChange={(e) => setVersion(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <p className='wf-label'>
                Approvers ({doc.approvers.filter((a) => a.signed).length} of{" "}
                {doc.approvers.length} signed)
            </p>
            <ul className='wf-plain'>
                {doc.approvers.map((a) => (
                    <li key={a.name}>
                        {a.signed ? "●" : "○"} {a.name} ·{" "}
                        {a.signed ? "approved" : "waiting"}
                    </li>
                ))}
            </ul>

            <div className='wf-field'>
                <label htmlFor='comment'>Comment</label>
                <textarea
                    id='comment'
                    className='wf-input'
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
                <small>
                    Required to request changes or reject. The submitter sees
                    it.
                </small>
            </div>
            {error && (
                <p
                    className='wf-error'
                    role='alert'
                >
                    {error}
                </p>
            )}
            <div className='wf-actions'>
                <button
                    className='wf-btn wf-btn--primary'
                    type='button'
                    onClick={approve}
                >
                    Approve
                </button>
                <button
                    className='wf-btn'
                    type='button'
                    onClick={() => send(false)}
                >
                    Request changes
                </button>
                <button
                    className='wf-btn'
                    type='button'
                    onClick={() => send(true)}
                >
                    Reject
                </button>
            </div>
        </section>
    );
}

export default function ReviewPage() {
    const user = useCurrentUser();
    const docs = useDocuments();
    const [selectedId, setSelectedId] = useState(null);
    const [message, setMessage] = useState("");

    const queue = docs.filter(
        (d) =>
            d.status === "under-review" &&
            d.approvers.some((a) => a.name === user.name && !a.signed),
    );
    const selected = queue.find((d) => d.id === selectedId) ?? queue[0];

    return (
        <AppLayout>
            <div className='wf'>
                <AccountSwitcher />
                <h1>Review queue</h1>
                <p>Submissions waiting for your sign-off.</p>
                {message && (
                    <p
                        className='wf-message'
                        role='status'
                    >
                        {message}
                    </p>
                )}

                {user.role !== "partner" ? (
                    <p>
                        Only partners review submissions. Switch to Nolan Reyes
                        or Grace Okafor.
                    </p>
                ) : queue.length === 0 ? (
                    <p>Nothing is waiting for your review.</p>
                ) : (
                    <div className='wf-split'>
                        <div>
                            {queue.map((d) => (
                                <button
                                    key={d.id}
                                    type='button'
                                    onClick={() => {
                                        setSelectedId(d.id);
                                        setMessage("");
                                    }}
                                    className={`wf-item${d.id === selected.id ? " is-selected" : ""}`}
                                >
                                    <strong>{d.title}</strong>
                                    <small>
                                        {d.submittedBy} · {d.department} ·{" "}
                                        {d.submittedAt}
                                    </small>
                                </button>
                            ))}
                        </div>
                        <Detail
                            key={selected.id}
                            doc={selected}
                            onDone={setMessage}
                        />
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
