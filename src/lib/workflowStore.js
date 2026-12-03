"use client";

// Simplest possible shared store: everything lives in the browser (localStorage).
// Replace read()/write() with Supabase calls later; pages only use the exports below.
import { useSyncExternalStore } from "react";
import { CATEGORIES, buildName, buildLocation } from "./guidelines";

// Demo accounts (stand-in for sign-in)
export const USERS = [
    {
        id: "antonio",
        name: "Antonio Silva",
        role: "employee",
        title: "Employee",
    },
    {
        id: "nolan",
        name: "Nolan Reyes",
        role: "partner",
        title: "Lead partner",
    },
    {
        id: "grace",
        name: "Grace Okafor",
        role: "partner",
        title: "Second partner",
    },
    {
        id: "lidia",
        name: "Lidia Holloway",
        role: "publisher",
        title: "Publisher",
    },
];

export const STATUS_LABELS = {
    "under-review": "Under review",
    "changes-requested": "Changes requested",
    rejected: "Rejected",
    "ready-to-publish": "Ready to publish",
    published: "Published",
};

const KEY = "relay-workflow-v1";
const today = () =>
    new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

// Policies need both partners, everything else only the lead partner.
export const approversFor = (category) =>
    ["Nolan Reyes", "Grace Okafor"]
        .slice(0, CATEGORIES.find((c) => c.name === category)?.partners ?? 1)
        .map((name) => ({ name, signed: false }));

const mk = (id, title, category, status, o = {}) => {
    const version = o.version ?? "1";
    const base = {
        department: "Accounting",
        category,
        title,
        version,
        period: "2025-11",
    };
    return {
        id,
        title,
        category,
        status,
        version,
        department: "Accounting",
        period: "2025-11",
        description: `Describes ${title.toLowerCase()}.`,
        audience: "All staff",
        minor: !!o.minor,
        finalName: buildName(base),
        location: buildLocation("Accounting", category),
        submittedBy: "Antonio Silva",
        submittedAt: "Nov 26, 2025",
        approvers: o.approvers ?? approversFor(category),
        comments: o.comments ?? [],
        viewingTag: "All staff",
        alsoShow: [],
    };
};

const SEED = {
    userId: "antonio",
    docs: [
        mk(1, "Caseware Compilation Procedures", "ProcessDoc", "under-review"),
        mk(2, "Expense Policy", "Policy", "under-review"),
        mk(3, "Client Onboarding Checklist", "ProcessDoc", "under-review"),
        mk(4, "Expense Form", "Template", "ready-to-publish", {
            minor: true,
            version: "2.1",
            approvers: [],
        }),
        mk(5, "Travel Reimbursement Form", "Template", "ready-to-publish", {
            approvers: [{ name: "Nolan Reyes", signed: true }],
        }),
        mk(
            6,
            "Evergreen Chartered Professional Accountants Financials",
            "Template",
            "published",
            {
                approvers: [{ name: "Nolan Reyes", signed: true }],
                comments: [
                    {
                        by: "Nolan Reyes",
                        text: "Approved",
                        date: "Nov 27, 2025",
                    },
                ],
            },
        ),
    ],
};

let cache = null;
const listeners = new Set();

function read() {
    if (cache) return cache;
    try {
        const raw = localStorage.getItem(KEY);
        cache = raw ? JSON.parse(raw) : SEED;
    } catch {
        cache = SEED;
    }
    return cache;
}

function write(next) {
    cache = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
}

const subscribe = (l) => {
    listeners.add(l);
    return () => listeners.delete(l);
};
const useStore = () => useSyncExternalStore(subscribe, read, () => SEED);

export const useDocuments = () => useStore().docs;
export const useCurrentUser = () => {
    const s = useStore();
    return USERS.find((u) => u.id === s.userId) ?? USERS[0];
};

const me = (s) => USERS.find((u) => u.id === s.userId) ?? USERS[0];
const patch = (id, fn) => {
    const s = read();
    write({ ...s, docs: s.docs.map((d) => (d.id === id ? fn(d, me(s)) : d)) });
};
const withComment = (d, u, text) => [
    ...d.comments,
    { by: u.name, text, date: today() },
];

export const setCurrentUser = (userId) => write({ ...read(), userId });
export const resetDemoData = () => write({ ...SEED, userId: read().userId });

// Employee: send a document for approval. A minor update skips partner review.
export function submitDocument(f) {
    const s = read();
    const minor = f.changeType === "minor";
    const version = minor ? "1.1" : "1";
    const title = f.title.trim();
    write({
        ...s,
        docs: [
            ...s.docs,
            {
                id: Math.max(0, ...s.docs.map((d) => d.id)) + 1,
                title,
                category: f.category,
                department: f.department,
                period: f.period,
                description: f.description.trim(),
                audience: f.audience,
                minor,
                version,
                finalName: buildName({ ...f, title, version }),
                location: buildLocation(f.department, f.category),
                submittedBy: me(s).name,
                submittedAt: today(),
                status: minor ? "ready-to-publish" : "under-review",
                approvers: minor ? [] : approversFor(f.category),
                comments: [],
                viewingTag: f.audience,
                alsoShow: [],
            },
        ],
    });
}

// Partner: sign off. When every required partner has signed, it moves to the publish queue.
export const approveDocument = (id, { finalName, version, comment }) =>
    patch(id, (d, u) => {
        const approvers = d.approvers.map((a) =>
            a.name === u.name ? { ...a, signed: true } : a,
        );
        const text = comment.trim()
            ? `Approved: ${comment.trim()}`
            : "Approved";
        return {
            ...d,
            finalName,
            version,
            approvers,
            comments: withComment(d, u, text),
            status: approvers.every((a) => a.signed)
                ? "ready-to-publish"
                : "under-review",
        };
    });

// Partner: send back for changes, or reject. A comment is required (checked in the page).
export const requestChanges = (id, comment, reject = false) =>
    patch(id, (d, u) => ({
        ...d,
        status: reject ? "rejected" : "changes-requested",
        comments: withComment(d, u, comment.trim()),
    }));

// Employee: send it back in after fixing the requested changes
export const resubmitDocument = (id) =>
    patch(id, (d) => ({
        ...d,
        status: "under-review",
        approvers: d.approvers.map((a) => ({ ...a, signed: false })),
    }));

// Publisher: publish with a viewing tag and extra departments
export const publishDocument = (id, { viewingTag, alsoShow }) =>
    patch(id, (d, u) => ({
        ...d,
        status: "published",
        viewingTag,
        alsoShow,
        publishedAt: today(),
        comments: withComment(d, u, "Published"),
    }));

// Publisher: "No, send back for approval" on a minor update
export const returnToApproval = (id) =>
    patch(id, (d) => ({
        ...d,
        minor: false,
        version: "1",
        status: "under-review",
        approvers: approversFor(d.category),
        finalName: buildName({ ...d, version: "1" }),
    }));
