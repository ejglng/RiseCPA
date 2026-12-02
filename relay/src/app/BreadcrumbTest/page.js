import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";

export default function BreadcrumbTest() {

    return (
        <div>

            <Breadcrumb
                items={[
                    { label: "Home", href: "/" },
                    { label: "Upload Document" }
                ]}
            />

            <Breadcrumb
                items={[
                    { label: "Home", href: "/" },
                    { label: "Departments", href: "#" },
                    { label: "Human Resources" }
                ]}
            />

        </div>
    )
}