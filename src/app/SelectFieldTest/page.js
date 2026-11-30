import AppLayout from "../../components/AppLayout/AppLayout";
import SelectField from "../../components/SelectField/SelectField";

export default function SelectFieldTest() {
    return (
        <AppLayout>
            <h1>Select Field Test</h1>

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "24px",
                    maxWidth: "400px",
                }}
            >
                <SelectField
                    id='department'
                    label='Department'
                    placeholder='All departments'
                    options={[
                        { value: "accounting", label: "Accounting" },
                        { value: "hr", label: "Human Resources" },
                        { value: "marketing", label: "Marketing" },
                    ]}
                />

                <SelectField
                    id='category'
                    label='Category'
                    placeholder='All categories'
                    options={[
                        { value: "policy", label: "Policy" },
                        { value: "template", label: "Template" },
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
            </div>
        </AppLayout>
    );
}
