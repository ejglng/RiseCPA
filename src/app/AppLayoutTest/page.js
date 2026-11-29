import AppLayout from "../../components/AppLayout/AppLayout";

export default function AppLayoutTest() {

    return (
        <AppLayout>

            {/* Add your page-specific content/components here. */}
            <div>
                <div style={{ minHeight: "1500px" }}>
                    <h1>Home Page</h1>
                    <p>Welcome to Relay!</p>
                </div>
            </div>

        </AppLayout>
    )
}