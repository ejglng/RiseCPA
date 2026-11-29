import "./TopBar.css";
import TopBarItem from "./TopBarItem";
import TopBarSearch from "./TopBarSearch";

export default function TopBar() {

    return (
        <header className="topbar">

             <div className="topbar__left">
                <img
                    className="topbar__logo"
                    src="/icons/Relay_LOGO.svg"
                    alt="Relay"
                />
            </div>

            <div className="topbar__center">
                <TopBarSearch />
            </div>

            <div className="topbar__right">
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
                    label="User Guide"
                    size={50}
                />

                <button className="topbar__avatar">
                LH
                </button>

            </div>
            

        </header>
    )

}