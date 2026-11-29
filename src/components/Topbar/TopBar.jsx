import "./TopBar.css";
import TopBarItem from "./TopBarItem";

export default function TopBar() {

    return (
        <header className="topbar">

            <TopBarItem
                icon="/icons/Settings.svg"
                label="Settings"
                size={50}
            />

            <TopBarItem
                icon="/icons/Notification_normal.svg"
                label="Notifications"
                size={50}
            />

            <TopBarItem
                icon="/icons/Guide_Top.svg"
                label="Help"
                size={50}
            />

        </header>
    )

}