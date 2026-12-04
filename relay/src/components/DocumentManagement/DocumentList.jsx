"use client";

import { useState } from "react";
import FileIcon from "./FileIcon";

export default function DocumentList({ title, count, documents, groups, selectedId, onSelect }) {
    const [closed, setClosed] = useState({});
    const toggle = (id) => setClosed((c) => ({ ...c, [id]: !c[id] }));

    const docRow = (d) => (
        <button
            key={d.id}
            className={`dm-row${d.id === selectedId ? " is-selected" : ""}`}
            onClick={() => onSelect(d.id)}
            aria-pressed={d.id === selectedId}
        >
            <span />
            <FileIcon type={d.type} />
            <span className="dm-row__name">{d.name}</span>
            <span>{d.version}</span>
            <span>{d.updatedBy}</span>
            <span>{d.date}</span>
        </button>
    );

    return (
        <section className="dm-list" aria-label={title}>
            <div className="dm-list__head">
                <h2>{title}</h2>
                <span>{count} documents</span>
            </div>

            <div className="dm-row dm-row--head">
                <span />
                <span />
                <span>Name</span>
                <span>Version</span>
                <span>Last Updated By</span>
                <span>Date</span>
            </div>

            {documents && documents.map(docRow)}

            {groups && groups.map((g) => (
                <div key={g.id}>
                    <button className="dm-row dm-row--folder" onClick={() => toggle(g.id)} aria-expanded={!closed[g.id]}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"
                             strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                             style={{ transform: closed[g.id] ? "none" : "rotate(90deg)" }} aria-hidden="true">
                            <polyline points="9,5 16,12 9,19" />
                        </svg>
                        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                            <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#f6c343" />
                        </svg>
                        <span className="dm-row__name">{g.name}</span>
                    </button>
                    {!closed[g.id] && g.documents.map(docRow)}
                </div>
            ))}

            {count === 0 && (
                <p className="dm-list__empty">
                    No documents to display.
                </p>
            )}
        </section>
    );
}
