"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import "./SidebarItem.css";

export default function SidebarItem({
    icon,
    label,
    href
}) {

    const pathname = usePathname();

    // Check whether this navigation item is active
    const isActive = Boolean(
        href &&
        (
            pathname === href ||
            (
                href !== "/" &&
                pathname.startsWith(`${href}/`)
            )
        )
    );

    const className = `sidebar-item${
        isActive ? " sidebar-item--active" : ""
    }`;

    const content = (
        <>
            <img
                className="sidebar-item__icon"
                src={icon}
                alt=""
            />

            <span className="sidebar-item__tooltip">
                {label}
            </span>
        </>
    );

    // Render a navigation link when a route is available
    if (href) {

        return (
            <Link
                href={href}
                className={className}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
            >
                {content}
            </Link>
        );

    }

    // Keep unavailable navigation items visible
    return (
        <button
            type="button"
            className="sidebar-item sidebar-item--unavailable"
            aria-label={`${label} (Coming soon)`}
            aria-disabled="true"
        >
            {content}
        </button>
    );
}