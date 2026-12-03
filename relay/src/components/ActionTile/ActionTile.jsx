
import Link from "next/link";
import "./ActionTile.css";

export default function ActionTile({
  title,
  desc,
  fileIcon,
  href
}) {
  const content = (
    <>
      <img
        className="action-tile__icon"
        src={fileIcon}
        alt=""
      />

      <p className="action-tile__title">
        {title}
      </p>

      <p className="action-tile__desc">
        {desc}
      </p>
    </>
  );

  // Render a navigable tile when a destination is provided
  if (href) {
    return (
      <Link
        href={href}
        className="action-tile action-tile--link"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="action-tile">
      {content}
    </div>
  );
}
