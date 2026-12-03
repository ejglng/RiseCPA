import "./TopBarItem.css";

export default function TopBarItem({ icon, label, size, onClick }) {
    return (
        <button
            className='topbar-item'
            onClick={onClick}
        >
            <img
                className='topbar-item__icon'
                src={icon}
                alt={label}
                width={size}
                height={size}
            />

            <span className='topbar-item__tooltip'>{label}</span>
        </button>
    );
}
