import AppLayout from "../../components/AppLayout/AppLayout";
import "./FindDocuments.css";

export default function FindDocumentsPage() {
    return (
        <AppLayout>
            <section className='find-documents'>
                <header className='find-documents__header'>
                    <h1>Find documents</h1>
                    <p>
                        Search every Published folder you have access to. Click
                        a document for its details and history.
                    </p>
                </header>
            </section>
        </AppLayout>
    );
}
