import "./AppLayout.css";
import Sidebar from "../Sidebar/Sidebar";
import TopBar from "../Topbar/TopBar";
import Footer from "../Footer/Footer";

export default function AppLayout({ children }) {

    return (
        <div className="app-layout">

            <TopBar />

            <div className="app-layout__body">

                <Sidebar />

                <div className="app-layout__main">

                    <main className="app-layout__content">
                        {children}
                    </main>

                    <Footer />

                </div>

            </div>

        </div>
    )
}