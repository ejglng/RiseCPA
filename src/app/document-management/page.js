"use client";

import { useState } from "react";
import Link from "next/link";
import AppLayout from "../../components/AppLayout/AppLayout";
import SearchBar from "../../components/search-bar-ej/SearchBar";
import StatCards from "../../components/PublishedDocuments/StatCards";
import DocumentList from "../../components/DocumentManagement/DocumentList";
import DocumentDetails from "../../components/DocumentManagement/DocumentDetails";
import { PENDING_REVIEW, READY_TO_PUBLISH } from "../../components/DocumentManagement/reviewData";
import "../../components/PublishedDocuments/published.css";
import "../../components/DocumentManagement/document-management.css";

const COPY = {
    manager: {
        subtitle: "Review the documents submitted to your department.",
        listTitle: "Pending Review",
        statLabel: "In Review",
        firstId: 2,
    },
    partner: {
        subtitle: "Approve the documents that are ready to publish.",
        listTitle: "Ready to Publish",
        statLabel: "Ready to Publish",
        firstId: 102,
    },
};

export default function DocumentManagementPage() {
    // The role will come from sign-in later. The switcher is only for previewing both layouts.
    const [role, setRole] = useState("manager");
    const [query, setQuery] = useState("");
    const [applied, setApplied] = useState("");
    const [sort, setSort] = useState("date");
    const [showFilters, setShowFilters] = useState(false);
    const [selectedId, setSelectedId] = useState(COPY.manager.firstId);
    const [notes, setNotes] = useState("");

    const copy = COPY[role];
    const q = applied.trim().toLowerCase();
    const matches = (d) => d.name.toLowerCase().includes(q);
    const order = (list) =>
        sort === "name" ? [...list].sort((a, b) => a.name.localeCompare(b.name)) : list;

    const documents = role === "manager" ? order(PENDING_REVIEW.filter(matches)) : null;
    const groups =
        role === "partner"
            ? READY_TO_PUBLISH.map((g) => ({ ...g, documents: order(g.documents.filter(matches)) }))
                  .filter((g) => g.documents.length > 0)
            : null;

    const allDocs = role === "manager" ? PENDING_REVIEW : READY_TO_PUBLISH.flatMap((g) => g.documents);
    const selected = allDocs.find((d) => d.id === selectedId) ?? null;
    const count = documents ? documents.length : groups.reduce((n, g) => n + g.documents.length, 0);

    function changeRole(next) {
        setRole(next);
        setSelectedId(COPY[next].firstId);
        setNotes("");
    }

    function select(id) {
        setSelectedId(id);
        setNotes("");
    }

    return (
        <AppLayout>
            <div className="pd dm">
                <nav className="pd-crumbs" aria-label="Breadcrumb">
                    <Link href="/">Home</Link> / <Link href="/document-management">Document Management</Link>
                </nav>

                <div className="pd__body">
                    <header className="dm-title">
                        <div>
                            <h1>Document Management</h1>
                            <p>{copy.subtitle}</p>
                        </div>
                        <label className="dm-role">
                            View as
                            <select className="pd-select" value={role} onChange={(e) => changeRole(e.target.value)}>
                                <option value="manager">Manager</option>
                                <option value="partner">Partner</option>
                            </select>
                        </label>
                    </header>

                    <StatCards
                        stats={[
                            { value: "30", label: "Published Documents" },
                            { value: "05", label: copy.statLabel },
                            { value: "02", label: "My Submissions" },
                        ]}
                        onUpload={() => console.log("upload new draft")}
                    />

                    <section className="pd-filter" aria-label="Search and filter">
                        <div className="pd-filter__search-row">
                            <div className="pd-filter__search">
                                <SearchBar
                                    placeholder="Search document"
                                    showFolder={false}
                                    showButton={false}
                                    onQueryChange={setQuery}
                                    onSubmit={() => setApplied(query)}
                                />
                            </div>
                            <button className="pd-btn" type="button" aria-expanded={showFilters}
                                    onClick={() => setShowFilters((s) => !s)}>
                                Filter
                            </button>
                            <button className="pd-btn" type="button" onClick={() => setApplied(query)}>
                                Search
                            </button>
                        </div>
                        {showFilters && (
                            <div className="pd-filter__row">
                                <select className="pd-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
                                    <option value="date">Date (newest first)</option>
                                    <option value="name">Name (A–Z)</option>
                                </select>
                            </div>
                        )}
                    </section>

                    <div className="dm-main">
                        <DocumentList
                            title={copy.listTitle}
                            count={count}
                            documents={documents}
                            groups={groups}
                            selectedId={selectedId}
                            onSelect={select}
                        />
                        <DocumentDetails
                            doc={selected}
                            notes={notes}
                            onNotesChange={setNotes}
                            onAction={(action) => console.log(action, selected?.id, notes)}
                        />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
