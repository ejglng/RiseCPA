"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "../../components/AppLayout/AppLayout";
import AccountSwitcher from "../../components/Workflow/AccountSwitcher";
import { submitDocument, approversFor } from "../../lib/workflowStore";
import {
    DEPARTMENTS,
    CATEGORIES,
    AUDIENCES,
    buildName,
    buildLocation,
    suggestDetails,
} from "../../lib/guidelines";
import "../../components/Workflow/workflow.css";

export default function SubmitPage() {
    const router = useRouter();
    const [fileName, setFileName] = useState("");
    const [f, setF] = useState({
        title: "",
        department: "Accounting",
        category: CATEGORIES[0].name,
        period: "",
        description: "",
        audience: AUDIENCES[0],
        changeType: "new",
    });
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    // Default the period to the current month once the page has loaded.
    // (new Date() can't run while the page renders: Cache Components blocks it.)
    useEffect(() => {
        setF((x) => ({ ...x, period: new Date().toISOString().slice(0, 7) }));
    }, []);

    const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
    const minor = f.changeType === "minor";
    const version = minor ? "1.1" : "1";
    const hasTitle = f.title.trim() !== "";

    async function suggest() {
        if (!fileName) return setError("Choose a file first.");
        setError("");
        const s = await suggestDetails(fileName);
        setF((x) => ({ ...x, ...s }));
        setNotice(
            "Suggested by Relay (rule-based demo). Check each field before submitting.",
        );
    }

    function submit() {
        if (!hasTitle || !f.description.trim())
            return setError("File title and description are required.");
        submitDocument(f);
        router.push("/my-submissions");
    }

    return (
        <AppLayout>
            <div className='wf'>
                <AccountSwitcher />
                <h1>Submit a draft or idea</h1>
                <p>
                    Nobody writes directly to a Published folder. Submissions go
                    to partner approval, then a Publisher publishes them.
                </p>

                <div className='wf-split wf-split--submit'>
                    <div>
                        <section className='wf-card'>
                            <h2>1. Upload a file</h2>
                            <input
                                type='file'
                                aria-label='Choose a file (only its name is used for now)'
                                onChange={(e) =>
                                    e.target.files[0] &&
                                    setFileName(e.target.files[0].name)
                                }
                            />
                            {fileName && <p className='wf-mono'>{fileName}</p>}
                            <div className='wf-smart'>
                                <span>
                                    Smart Publish: Relay suggests the title and
                                    details. You confirm every value.
                                </span>
                                <button
                                    className='wf-btn wf-btn--primary'
                                    type='button'
                                    onClick={suggest}
                                >
                                    Suggest details
                                </button>
                            </div>
                            {notice && (
                                <p
                                    role='status'
                                    className='wf-notice'
                                >
                                    {notice}
                                </p>
                            )}
                        </section>

                        <section className='wf-card'>
                            <h2>2. Required details</h2>
                            <div className='wf-field'>
                                <label htmlFor='title'>File title *</label>
                                <input
                                    id='title'
                                    className='wf-input'
                                    type='text'
                                    placeholder='e.g. Employee Handbook'
                                    value={f.title}
                                    onChange={(e) =>
                                        set("title", e.target.value)
                                    }
                                />
                            </div>
                            <div className='wf-grid'>
                                <div className='wf-field'>
                                    <label htmlFor='department'>
                                        Department *
                                    </label>
                                    <select
                                        id='department'
                                        className='wf-input'
                                        value={f.department}
                                        onChange={(e) =>
                                            set("department", e.target.value)
                                        }
                                    >
                                        {DEPARTMENTS.map((d) => (
                                            <option key={d.code}>
                                                {d.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className='wf-field'>
                                    <label htmlFor='category'>Category *</label>
                                    <select
                                        id='category'
                                        className='wf-input'
                                        value={f.category}
                                        onChange={(e) =>
                                            set("category", e.target.value)
                                        }
                                    >
                                        {CATEGORIES.map((c) => (
                                            <option key={c.name}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className='wf-field'>
                                    <label htmlFor='period'>Period *</label>
                                    <input
                                        id='period'
                                        className='wf-input'
                                        type='month'
                                        value={f.period}
                                        onChange={(e) =>
                                            set("period", e.target.value)
                                        }
                                    />
                                </div>
                                <div className='wf-field'>
                                    <label htmlFor='audience'>
                                        Suggested audience
                                    </label>
                                    <select
                                        id='audience'
                                        className='wf-input'
                                        value={f.audience}
                                        onChange={(e) =>
                                            set("audience", e.target.value)
                                        }
                                    >
                                        {AUDIENCES.map((a) => (
                                            <option key={a}>{a}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className='wf-field'>
                                <label htmlFor='description'>
                                    Description *
                                </label>
                                <textarea
                                    id='description'
                                    className='wf-input'
                                    rows={3}
                                    value={f.description}
                                    onChange={(e) =>
                                        set("description", e.target.value)
                                    }
                                />
                            </div>
                            <fieldset className='wf-field'>
                                <legend>
                                    New document, or an update to a published
                                    one?
                                </legend>
                                <label>
                                    <input
                                        type='radio'
                                        name='change'
                                        checked={!minor}
                                        onChange={() =>
                                            set("changeType", "new")
                                        }
                                    />{" "}
                                    New document
                                </label>{" "}
                                <label>
                                    <input
                                        type='radio'
                                        name='change'
                                        checked={minor}
                                        onChange={() =>
                                            set("changeType", "minor")
                                        }
                                    />{" "}
                                    Minor update (skips partner review)
                                </label>
                            </fieldset>
                        </section>
                    </div>

                    <aside>
                        <section className='wf-card'>
                            <h2>File structure preview</h2>
                            {hasTitle ? (
                                <>
                                    <p className='wf-label'>Final name</p>
                                    <p className='wf-mono'>
                                        {buildName({ ...f, version })}
                                    </p>
                                    <p className='wf-label'>Location</p>
                                    <p>
                                        {buildLocation(
                                            f.department,
                                            f.category,
                                        )}
                                    </p>
                                    <p className='wf-label'>Version</p>
                                    <p>v{version}</p>
                                </>
                            ) : (
                                <p>Add a file title.</p>
                            )}
                        </section>
                        <section className='wf-card'>
                            <h2>Approval route</h2>
                            {minor ? (
                                <p>
                                    No partner review. Goes straight to the
                                    publish queue.
                                </p>
                            ) : (
                                <ol className='wf-route'>
                                    {approversFor(f.category).map((a) => (
                                        <li key={a.name}>{a.name}</li>
                                    ))}
                                    <li>Publisher</li>
                                </ol>
                            )}
                        </section>
                        {error && (
                            <p
                                className='wf-error'
                                role='alert'
                            >
                                {error}
                            </p>
                        )}
                        <button
                            className='wf-btn wf-btn--primary wf-btn--block'
                            type='button'
                            onClick={submit}
                        >
                            Submit for review
                        </button>
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}
