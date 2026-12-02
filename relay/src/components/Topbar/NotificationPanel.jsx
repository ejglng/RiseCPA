import "./NotificationPanel.css";

export default function NotificationPanel({ notifications }) {

    return (
        <div className="notification-panel">

            <h3 className="notification-panel__title">
                Notifications
            </h3>

            <div className="notification-panel__list">

                {notifications.map((notification) => (
                    <div
                        className="notification-panel__item"
                        key={notification.id}
                    >
                        <p className="notification-panel__message">
                            {notification.message}
                        </p>

                        <p className="notification-panel__date">
                            {notification.date}
                        </p>
                    </div>
                ))}

            </div>

        </div>
    )
}