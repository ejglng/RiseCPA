"use client";

import Link from "next/link";
import AppLayout from "../components/AppLayout/AppLayout";
import AccountSwitcher from "../components/Workflow/AccountSwitcher";
import PendingReviewPublish from "../components/Workflow/PendingReviewPublish";
import { useCurrentUser } from "../lib/workflowStore";
import "../components/Workflow/workflow.css";

export default function HomePage() {
    const user = useCurrentUser();

    return (
        <AppLayout>
            <div className='wf'>
                <AccountSwitcher />
                <div className='wf-head'>
                    <div>
                        <h1>Welcome back, {user.name}!</h1>
                        <p>{user.title}</p>
                    </div>
                    <Link
                        href='/submit'
                        className='wf-btn wf-btn--primary'
                    >
                        Upload New Document
                    </Link>
                </div>

                <div
                    className='wf-actions'
                    style={{ margin: "16px 0" }}
                >
                    <Link
                        href='/my-submissions'
                        className='wf-btn'
                    >
                        My Submissions
                    </Link>
                    <Link
                        href='/review'
                        className='wf-btn'
                    >
                        Review queue
                    </Link>
                    <Link
                        href='/publish'
                        className='wf-btn'
                    >
                        Publish
                    </Link>
                </div>

                <PendingReviewPublish />
            </div>
        </AppLayout>
    );
}
