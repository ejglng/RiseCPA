"use client";

import Link from "next/link";
import { useDocuments, useCurrentUser } from "../../lib/workflowStore";
import "./workflow.css";

// Homepage widget. Add <PendingReviewPublish /> to the homepage. Employees see nothing.
export default function PendingReviewPublish() {
    const user = useCurrentUser();
    const docs = useDocuments();
    if (user.role === "employee") return null;

    const review = docs.filter(
        (d) =>
            d.status === "under-review" &&
            d.approvers.some((a) => a.name === user.name && !a.signed),
    );
    const publish =
        user.role === "publisher"
            ? docs.filter((d) => d.status === "ready-to-publish")
            : [];
    const items = [
        ...review.map((d) => ({ d, href: "/review", label: "Pending Review" })),
        ...publish.map((d) => ({
            d,
            href: "/publish",
            label: "Ready to Publish",
        })),
    ].slice(0, 4);
    const pad = (n) => String(n).padStart(2, "0");

    return (
        <section
            className='wf-widget'
            aria-label='Pending Review and Publish'
        >
            <h2>Pending Review &amp; Publish</h2>
            <div className='wf-widget__counts'>
                <div>
                    <strong>{pad(review.length)}</strong>To Review
                </div>
                <div>
                    <strong>{pad(publish.length)}</strong>Ready to Publish
                </div>
            </div>
            <ul>
                {items.map(({ d, href, label }) => (
                    <li key={d.id}>
                        <span>{d.title}</span>
                        <small>{label}</small>
                        <Link href={href}>Review &gt;&gt;</Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
