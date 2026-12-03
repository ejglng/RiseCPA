"use client";

import {
    USERS,
    useCurrentUser,
    setCurrentUser,
    resetDemoData,
} from "../../lib/workflowStore";

// Demo only: stands in for sign-in. Remove once real accounts exist.
export default function AccountSwitcher() {
    const user = useCurrentUser();
    return (
        <div className='wf-account'>
            <label>
                Demo account{" "}
                <select
                    className='wf-input wf-input--inline'
                    value={user.id}
                    onChange={(e) => setCurrentUser(e.target.value)}
                >
                    {USERS.map((u) => (
                        <option
                            key={u.id}
                            value={u.id}
                        >
                            {u.name} ({u.title})
                        </option>
                    ))}
                </select>
            </label>
            <button
                type='button'
                className='wf-link'
                onClick={resetDemoData}
            >
                Reset demo data
            </button>
        </div>
    );
}
