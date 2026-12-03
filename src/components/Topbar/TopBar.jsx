"use client";

import { useState, useEffect, useRef } from "react";

import "./TopBar.css";
import TopBarItem from "./TopBarItem";
import TopBarSearch from "./TopBarSearch";
import NotificationPanel from "./NotificationPanel";

export default function TopBar() {
    // Mock data
    const notifications = [
        {
            id: 1,
            message: 'Minor update "Expense Form" is in the publish queue.',
            date: "Nov 26, 2025",
        },
        {
            id: 2,
            message: '"Travel Reimbursement Form" is ready to publish.',
            date: "Nov 26, 2025",
        },
        {
            id: 3,
            message: '"Accounts Payable Process" is ready to publish.',
            date: "Nov 23, 2025",
        },
    ];

    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const notificationRef = useRef(null);

    function toggleNotification() {
        setIsNotificationOpen(!isNotificationOpen);
    }

    useEffect(() => {
        function handleOutsideClick(event) {
            if (
                notificationRef.current &&
                !notificationRef.current.contains(event.target)
            ) {
                setIsNotificationOpen(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);

    return (
        <header className='topbar'>
            <div className='topbar__left'>
                <img
                    className='topbar__logo'
                    src='/icons/Relay_LOGO.svg'
                    alt='Relay'
                />
            </div>

            <div className='topbar__center'>
                <TopBarSearch />
            </div>

            <div className='topbar__right'>
                <TopBarItem
                    icon='/icons/Settings.svg'
                    label='Settings'
                    size={50}
                />

                <div
                    className='topbar__notification'
                    ref={notificationRef}
                >
                    <TopBarItem
                        icon='/icons/Notification_normal.svg'
                        label='Notifications'
                        size={50}
                        onClick={toggleNotification}
                    />

                    {isNotificationOpen && (
                        <NotificationPanel notifications={notifications} />
                    )}
                </div>

                <TopBarItem
                    icon='/icons/Guide_Top.svg'
                    label='User Guide'
                    size={50}
                />

                <button className='topbar__avatar'>LH</button>
            </div>
        </header>
    );
}
