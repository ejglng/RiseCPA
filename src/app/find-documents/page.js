import AppLayout from "../../components/AppLayout/AppLayout";
import SelectField from "../../components/SelectField/SelectField";
import "./FindDocuments.css";

const documents = [
    {
        id: 1,
        name: "Employee Handbook",
        version: "v7",
        path: "Human Resources / Published / Process",
        type: "docx",
        category: "Policy",
        department: "Human Resources",
        published: "Nov 2025",
        modified: "Nov 26, 2025",
    },
    {
        id: 2,
        name: "Vacation and Leave Policy",
        version: "v2.1",
        path: "Human Resources / Published / Process",
        type: "docx",
        category: "Policy",
        department: "Human Resources",
        published: "Nov 2025",
        modified: "Nov 26, 2025",
    },
    {
        id: 3,
        name: "2026 Operations Budget",
        version: "v2",
        path: "Accounting / Published / Budget",
        type: "xlsx",
        category: "Template",
        department: "Accounting",
        published: "Nov 2025",
        modified: "Nov 26, 2025",
    },
    {
        id: 4,
        name: "Accounts Payable Process",
        version: "v1",
        path: "Accounting / Published / Process",
        type: "docx",
        category: "ProcessDoc",
        department: "Accounting",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 5,
        name: "Bank Reconciliation Procedure",
        version: "v1",
        path: "Accounting / Published / Process",
        type: "docx",
        category: "ProcessDoc",
        department: "Accounting",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 6,
        name: "Month-end Close Process",
        version: "v4",
        path: "Accounting / Published / Process",
        type: "docx",
        category: "ProcessDoc",
        department: "Accounting",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 7,
        name: "Expense Form",
        version: "v2",
        path: "Accounting / Published / Templates",
        type: "xlsx",
        category: "Template",
        department: "Accounting",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 8,
        name: "IT Ticket Guide",
        version: "v3",
        path: "IT / Published / Process",
        type: "pdf",
        category: "Guide",
        department: "IT",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 9,
        name: "Document Organization Rules",
        version: "v1",
        path: "Operations / Innovation / Published / Process",
        type: "pdf",
        category: "Guide",
        department: "Operations / Innovation",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 10,
        name: "Version Control Guidelines",
        version: "v1",
        path: "Operations / Innovation / Published / Process",
        type: "pdf",
        category: "Guide",
        department: "Operations / Innovation",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 11,
        name: "File Naming Conventions",
        version: "v1",
        path: "Operations / Innovation / Published / Process",
        type: "pdf",
        category: "Guide",
        department: "Operations / Innovation",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
    {
        id: 12,
        name: "Remote Work Policy",
        version: "v1",
        path: "Human Resources / Published / Process",
        type: "docx",
        category: "Policy",
        department: "Human Resources",
        published: "Nov 2025",
        modified: "Nov 23, 2025",
    },
];
const fileIcons = {
    docx: "/icons/files/docx.svg",
    xlsx: "/icons/files/xlsx.svg",
    pdf: "/icons/files/pdf.svg",
    pptx: "/icons/files/pptx.svg",
};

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
                <div className='find-documents__controls'>
                    <div className='find-documents__search'>
                        {/* Temporary SearchBar */}
                        <input
                            type='search'
                            aria-label='Search documents'
                            placeholder='Search by title, file name, description or tag'
                            className='find-documents__search-input'
                        />

                        {/* Temporary Button */}
                        <button
                            type='button'
                            className='find-documents__search-button'
                        >
                            Search
                        </button>
                    </div>

                    <div className='find-documents__filters'>
                        <SelectField
                            id='department'
                            label='Department'
                            placeholder='All departments'
                            options={[
                                { value: "hr", label: "Human Resources" },
                                { value: "accounting", label: "Accounting" },
                                { value: "it", label: "IT" },
                                {
                                    value: "operations",
                                    label: "Operations / Innovation",
                                },
                            ]}
                        />

                        <SelectField
                            id='category'
                            label='Category'
                            placeholder='All categories'
                            options={[
                                { value: "policy", label: "Policy" },
                                { value: "template", label: "Template" },
                                { value: "processdoc", label: "ProcessDoc" },
                                { value: "guide", label: "Guide" },
                            ]}
                        />

                        <SelectField
                            id='year'
                            label='Year'
                            placeholder='Any year'
                            options={[
                                { value: "2026", label: "2026" },
                                { value: "2025", label: "2025" },
                                { value: "2024", label: "2024" },
                            ]}
                        />

                        {/* Temporary Button */}
                        <button
                            type='button'
                            className='find-documents__clear-button'
                        >
                            Clear filters
                        </button>
                    </div>
                </div>

                <section className='find-documents__results'>
                    <p className='find-documents__count'>
                        {documents.length} documents
                    </p>

                    <div className='find-documents__table-wrapper'>
                        <table
                            className='find-documents__table'
                            aria-label='Document search results'
                        >
                            <colgroup>
                                <col className='find-documents__col-name' />
                                <col className='find-documents__col-category' />
                                <col className='find-documents__col-department' />
                                <col className='find-documents__col-published' />
                                <col className='find-documents__col-modified' />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th scope='col'>Name</th>
                                    <th scope='col'>Category</th>
                                    <th scope='col'>Department</th>
                                    <th scope='col'>Published</th>
                                    <th scope='col'>Last updated</th>
                                </tr>
                            </thead>

                            <tbody>
                                {documents.map((document) => (
                                    <tr key={document.id}>
                                        <td>
                                            <div className='find-documents__file'>
                                                <img
                                                    className='find-documents__file-icon'
                                                    src={
                                                        fileIcons[
                                                            document.type
                                                        ] ||
                                                        "/icons/files/generic.svg"
                                                    }
                                                    alt={`${document.type.toUpperCase()} file`}
                                                />

                                                <div className='find-documents__file-info'>
                                                    <p className='find-documents__file-name'>
                                                        {document.name}

                                                        <span className='find-documents__file-version'>
                                                            {document.version}
                                                        </span>
                                                    </p>

                                                    <p className='find-documents__file-path'>
                                                        {document.path}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{document.category}</td>
                                        <td>{document.department}</td>
                                        <td>{document.published}</td>
                                        <td>{document.modified}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </section>
        </AppLayout>
    );
}
