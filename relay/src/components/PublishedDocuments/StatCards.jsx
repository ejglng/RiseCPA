export default function StatCards({ stats, onUpload }) {
    return (
        <section className="pd-stats" aria-label="Summary">
            {stats.map((s) => (
                <div className="pd-stat" key={s.label}>
                    <span className="pd-stat__value">{s.value}</span>
                    <span className="pd-stat__label">{s.label}</span>
                </div>
            ))}

            <button className="pd-stat pd-stat--action" onClick={onUpload}>
                <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor"
                     strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 16V4M7 9l5-5 5 5M4 15v4h16v-4" />
                </svg>
                <span className="pd-stat__label">Upload New Draft</span>
            </button>
        </section>
    );
}
