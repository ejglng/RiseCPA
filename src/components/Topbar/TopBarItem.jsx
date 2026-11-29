import "./TopBarItem.css";

export default function TopBarItem({ icon, label, size }) {

    return (
        <button className="topbar-item">
            <img
                className="topbar-item__icon"
                src={icon}
                alt={label}
                width={size}
                height={size}
            />

            <span className="topbar-item__tooltip">
                {label}
            </span>
        </button>
    )

}