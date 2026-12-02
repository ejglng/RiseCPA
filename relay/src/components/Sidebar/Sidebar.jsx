import "./Sidebar.css";

import SidebarItem from "./SidebarItem";

export default function Sidebar() {

    return (
        <div className="sidebar">

            <SidebarItem
                icon="/icons/Home.svg"
                label="Home"
                href="/HomePageLayout"
            />

            <SidebarItem
                icon="/icons/department.svg"
                label="Departments"
            />

            <SidebarItem
                icon="/icons/Document.svg"
                label="Documents"
                href="/find-documents"
            />

            <SidebarItem
                icon="/icons/Drive.svg"
                label="Drive"
            />

            <SidebarItem
                icon="/icons/guide.svg"
                label="Guides"
            />

            <hr className="sidebar-divider" />

            <SidebarItem
                icon="/icons/Add.svg"
                label="Add"
                href="/UploadPage"
            />

        </div>
    );
}