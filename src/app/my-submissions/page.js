"use client";

import { useState } from "react";
import Link from "next/link";
import AppLayout from "../../components/AppLayout/AppLayout";
import AccountSwitcher from "../../components/Workflow/AccountSwitcher";
import FileIcon from "../../components/Workflow/FileIcon";
import {
    useDocuments,
    useCurrentUser,
    STATUS_LABELS,
    resubmitDocument,
} from "../../lib/workflowStore";
import "../../components/Workflow/workflow.css";

const TABS = [
    ["all", "All", () => true],
    ["needs", "Needs you", (d) => d.status === "changes-requested"],
    [
        "progress",
        "In progress",
        (d) => d.status === "under-review" || d.status === "ready-to-publish",
    ],
    ["published", "Published", (d) => d.status === "published"],
    ["rejected", "Rejected", (d) => d.status === "rejected"],
];

export default function MySubmissionsPage() {
    const user = useCurrentUser();
    const mine = useDocuments()
        .filter((d) => d.submittedBy === user.name)
        .reverse();
    const [tab, setTab] = useState("all");
    const shown = mine.filter(TABS.find((t) => t[0] === tab)[2]);

    return (
        <AppLayout>
            <div className='wf'>
                <AccountSwitcher />
                <div className='wf-head'>
                    <div>
                        <h1>My Submissions</h1>
                        <p>
                            Everything you have submitted, where it is on its
                            route, and what the partners said.
                        </p>
                    </div>
                    <Link
                        href='/submit'
                        className='wf-btn wf-btn--primary'
                    >
                        Submit a document
                    </Link>
                </div>

                <div
                    className='wf-tabs'
                    role='tablist'
                >
                    {TABS.map(([id, label, fn]) => (
                        <button
                            key={id}
                            role='tab'
                            aria-selected={tab === id}
                            className={tab === id ? "is-active" : ""}
                            onClick={() => setTab(id)}
                        >
                            {label} ({mine.filter(fn).length})
                        </button>
                    ))}
                </div>

                {shown.length === 0 && <p>Nothing here yet.</p>}
                {shown.map((d) => (
                    <article
                        className='wf-card'
                        key={d.id}
                    >
                        <div className='wf-head'>
                            <div className='wf-file'>
                                <FileIcon />
                                <strong>{d.title}</strong>
                            </div>
                            <span className={`wf-badge wf-badge--${d.status}`}>
                                {STATUS_LABELS[d.status]}
                            </span>
                        </div>
                        <p className='wf-mono'>{d.finalName}</p>
                        <p className='wf-meta'>
                            {d.department} · {d.category} · v{d.version} ·{" "}
                            {d.minor ? "minor update" : "new"} · submitted{" "}
                            {d.submittedAt}
                        </p>

                        {d.approvers.length > 0 && (
                            <>
                                <p className='wf-label'>
                                    Approvers (
                                    {d.approvers.filter((a) => a.signed).length}{" "}
                                    of {d.approvers.length} signed)
                                </p>
                                <ul className='wf-plain'>
                                    {d.approvers.map((a) => (
                                        <li key={a.name}>
                                            {a.signed ? "●" : "○"} {a.name} ·{" "}
                                            {a.signed ? "approved" : "waiting"}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}

                        {d.comments.length > 0 && (
                            <>
                                <p className='wf-label'>Comments</p>
                                {d.comments.map((c, i) => (
                                    <p
                                        className='wf-comment'
                                        key={i}
                                    >
                                        <strong>{c.by}</strong> {c.text}{" "}
                                        <small>{c.date}</small>
                                    </p>
                                ))}
                            </>
                        )}

                        {d.status === "changes-requested" && (
                            <button
                                className='wf-btn'
                                type='button'
                                onClick={() => resubmitDocument(d.id)}
                            >
                                Resubmit after changes
                            </button>
                        )}
                    </article>
                ))}
            </div>
        </AppLayout>
    );
}
