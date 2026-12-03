"use client";

import { useState } from "react";
import AppLayout from "../../components/AppLayout/AppLayout";
import AccountSwitcher from "../../components/Workflow/AccountSwitcher";
import FileIcon from "../../components/Workflow/FileIcon";
import {
    useDocuments,
    useCurrentUser,
    publishDocument,
    returnToApproval,
} from "../../lib/workflowStore";
import { AUDIENCES, DEPARTMENTS } from "../../lib/guidelines";
import "../../components/Workflow/workflow.css";

function Detail({ doc, onDone }) {
    const [viewingTag, setViewingTag] = useState(doc.audience);
    const [alsoShow, setAlsoShow] = useState([]);

    const toggle = (name) =>
        setAlsoShow((list) =>
            list.includes(name)
                ? list.filter((n) => n !== name)
                : [...list, name],
        );

    function publish() {
        publishDocument(doc.id, { viewingTag, alsoShow });
        onDone(`Published ${doc.title} v${doc.version}.`);
    }

    function sendBack() {
        returnToApproval(doc.id);
        onDone("Sent back for partner approval.");
    }

    return (
        <section className='wf-card'>
            <div className='wf-file'>
                <FileIcon size={32} />
                <h2>{doc.title}</h2>
            </div>
            <p className='wf-meta'>
                {doc.department} · {doc.category} · {doc.period} · submitted by{" "}
                {doc.submittedBy}
            </p>
            <p>{doc.description}</p>
            <p className='wf-meta'>
                Version v{doc.version} ·{" "}
                {doc.minor ? "minor update" : "new document"}
            </p>
            <p className='wf-label'>Location</p>
            <p>{doc.location}</p>
            <p className='wf-label'>File name</p>
            <p className='wf-mono'>{doc.finalName}</p>

            {doc.approvers.length > 0 && (
                <ul className='wf-plain'>
                    {doc.approvers.map((a) => (
                        <li key={a.name}>● {a.name} · approved</li>
                    ))}
                </ul>
            )}

            {doc.minor && (
                <p
                    className='wf-warning'
                    role='alert'
                >
                    <strong>Minor update:</strong> no partner reviewed it. Is it
                    minor (a typo or slight edit that isn&apos;t notable)?
                </p>
            )}

            <div className='wf-field'>
                <label htmlFor='tag'>Final viewing tag *</label>
                <select
                    id='tag'
                    className='wf-input'
                    value={viewingTag}
                    onChange={(e) => setViewingTag(e.target.value)}
                >
                    {AUDIENCES.map((a) => (
                        <option key={a}>{a}</option>
                    ))}
                </select>
                <small>Submitter suggested {doc.audience}.</small>
            </div>

            <fieldset className='wf-field'>
                <legend>Also show for departments</legend>
                <div className='wf-checks'>
                    {DEPARTMENTS.map((d) => (
                        <label key={d.code}>
                            <input
                                type='checkbox'
                                checked={alsoShow.includes(d.name)}
                                onChange={() => toggle(d.name)}
                            />{" "}
                            {d.name}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className='wf-actions'>
                <button
                    className='wf-btn wf-btn--primary'
                    type='button'
                    onClick={publish}
                >
                    {doc.minor ? "Yes, publish as a minor update" : "Publish"}
                </button>
                {doc.minor && (
                    <button
                        className='wf-btn'
                        type='button'
                        onClick={sendBack}
                    >
                        No, send back for approval
                    </button>
                )}
            </div>
            <p className='wf-meta'>
                Publishing makes this the current version and it appears in its
                Published folder.
            </p>
        </section>
    );
}

export default function PublishPage() {
    const user = useCurrentUser();
    const docs = useDocuments();
    const [selectedId, setSelectedId] = useState(null);
    const [message, setMessage] = useState("");

    const queue = docs.filter((d) => d.status === "ready-to-publish");
    const selected = queue.find((d) => d.id === selectedId) ?? queue[0];

    return (
        <AppLayout>
            <div className='wf'>
                <AccountSwitcher />
                <h1>Publish</h1>
                <p>
                    Approved documents and minor updates waiting to go into
                    their department&apos;s Published folder.
                </p>
                {message && (
                    <p
                        className='wf-message'
                        role='status'
                    >
                        {message}
                    </p>
                )}

                {user.role !== "publisher" ? (
                    <p>
                        Only the Publisher can publish. Switch to Lidia
                        Holloway.
                    </p>
                ) : queue.length === 0 ? (
                    <p>Nothing is waiting to be published.</p>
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
                                        {d.minor ? "Minor update" : "Approved"}{" "}
                                        · {d.department} · v{d.version}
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
