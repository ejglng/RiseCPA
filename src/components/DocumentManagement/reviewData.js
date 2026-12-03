// Placeholder data. Replace with the real data layer later.
const base = {
    version: "v2.0",
    updatedBy: "Adele Vance",
    date: "Oct 30",
    department: "Human Resources",
    location: "Human Resources / Policy",
    uploadedBy: "Staff Member Name",
    submitted: "Nov 2, 2026",
};

const mk = (id, name, type = "page") => ({ ...base, id, name, type });

// Manager view: one flat list
export const PENDING_REVIEW = Array.from({ length: 13 }, (_, i) =>
    i === 1 ? mk(2, "HR_Onboarding_Guide", "docx") : mk(i + 1, "Page name")
);

// Partner view: documents grouped by department
export const READY_TO_PUBLISH = [
    { id: "hr", name: "Human Resources", documents: [
        mk(101, "Page name"),
        mk(102, "Employee_Policy_Manual", "docx"),
        mk(103, "Page name"),
        mk(104, "Page name"),
        mk(105, "Page name"),
    ] },
    { id: "finance", name: "Finance", documents: [
        mk(106, "Page name"),
        mk(107, "Page name"),
        mk(108, "Page name"),
    ] },
    { id: "tax", name: "Tax", documents: [
        mk(109, "Page name"),
        mk(110, "Page name"),
        mk(111, "Page name"),
        mk(112, "Page name"),
    ] },
];
