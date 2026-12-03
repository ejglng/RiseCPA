// Small inline icons: Word document (docx) or SharePoint page (anything else)
export default function FileIcon({ type, size = 22 }) {
    const isWord = type === "docx";
    return (
        <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
            <rect x="2" y="3" width="20" height="18" rx="3" fill={isWord ? "#185abd" : "#038387"} />
            <text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight="700"
                  fill="#fff" fontFamily="Arial, sans-serif">
                {isWord ? "W" : "S"}
            </text>
        </svg>
    );
}
