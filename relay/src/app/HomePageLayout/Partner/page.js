"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "../../../components/AppLayout/AppLayout";
import SearchBar from "../../../components/SearchBar/SearchBar";
import ActionTile from "../../../components/ActionTile/ActionTile";
import QuickAccessItem from "../../../components/QuickAccessItem/QuickAccessItem";
import PendingReviewPanel from "../../../components/PendingReviewPanel/PendingReviewPanel";
import "./homepage.css";
import HomepageHeader from "../../../components/HomepageHeader/HomepageHeader";

const ACTION_TILES = [
  {
    title: "My Department",
    desc: "Department files",
    fileIcon: "/icons/department.svg",
  },
  {
    title: "Upload Document",
    desc: "Submit new files",
    fileIcon: "/icons/upload_file.svg",
  },
  {
    title: "Published Files",
    desc: "Browse approved files",
    fileIcon: "/icons/Document.svg",
  },
  {
    title: "My Drafts",
    desc: "Continue editing",
    fileIcon: "/icons/Document.svg",
  },
];

const COMPANY_POLICIES = [
  {
    title: "Employee Handbook",
    desc: "Firm policies, conduct, benefits and time off for every employee.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "Vacation and Leave Policy",
    desc: "How to request vacation, sick days and other leave.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "Remote Work Policy",
    desc: "Who can work remotely, equipment and security expectations.",
    fileIcon: "/icons/file-word.svg",
  },
];

const SOPS = [
  {
    title: "Accounts Payable Process",
    desc: "How invoices are approved and paid each week.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "Bank Reconciliation Procedure",
    desc: "Accounting-only steps for reconciling the firm's bank accounts.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "Month-end Close Process",
    desc: "Checklist and deadlines for closing the books each month.",
    fileIcon: "/icons/file-word.svg",
  },
];

const HOW_TO_GUIDES = [
  {
    title: "IT Ticket Guide",
    desc: "How to raise an IT ticket and what to include.",
    fileIcon: "/icons/file-pdf.svg",
  },
  {
    title: "Document Organization Rules",
    desc: "Which folder each kind of document belongs in.",
    fileIcon: "/icons/file-pdf.svg",
  },
  {
    title: "Version Control Guidelines",
    desc: "When a change is minor or major, and how version numbers move.",
    fileIcon: "/icons/file-pdf.svg",
  },
];

const IT_TICKETS = [
  {
    title: "IT Ticket Guide",
    desc: "How to raise an IT ticket and what to include.",
    fileIcon: "/icons/file-pdf.svg",
  },
];

// const PENDING_TILES = [
//   {
//     amount: "02",
//     action: "In Review",
//   },
//   {
//     amount: "04",
//     action: "Ready to Publish",
//   },
// ];

// const DOC_REVIEWS = [
//   {
//     title: "Employee Policy Manual",
//     status: "Pending Review",
//     fileIcon: "/icons/file-word.svg",
//   },
//   {
//     title: "Expense Form v2",
//     status: "Ready to Publish",
//     fileIcon: "/icons/file-excel.svg",
//   },
// ];

export default function AppLayoutTest() {

    const router = useRouter();
    const [keyword, setKeyword] = useState("");

    // Navigate to the document search results
    function handleSearchSubmit({ query }) {
        const params = new URLSearchParams();

        if (query.trim()) {
            params.set("q", query.trim());
        }

        const search = params.toString();

        router.push(
            search
                ? `/find-documents?${search}`
                : "/find-documents"
        );
    }

    return (
    <AppLayout>
      <div className='homepage__container'>
        <div className='homepage__content'>
          <HomepageHeader />

          <div className='homepage__search-section'>
            <div className='homepage__searchbar-wrapper'>
             <SearchBar
                  placeholder="Search document"
                  showFolder={false}
                  showButton={false}
                  onSubmit={handleSearchSubmit}
                  onQueryChange={setKeyword}
              />
            </div>

            
            <div className="homepage__search-actions">

                <button
                    type="button"
                    className="homepage__filter-btn"
                    onClick={() =>
                        handleSearchSubmit({ query: keyword })
                    }
                >
                    <span
                        className="homepage__filter-icon"
                        aria-hidden="true"
                    >
                        &#9776;
                    </span>
                    Filter
                </button>

                <button
                    type="button"
                    className="homepage__search-btn"
                    onClick={() =>
                        handleSearchSubmit({ query: keyword })
                    }
                >
                    Search
                </button>

            </div>

          </div>

          <div className='homepage__actions-section'>
            <div className='homepage__action-tiles-row'>
              {ACTION_TILES.map((tile) => (
                <ActionTile
                  key={tile.title}
                  title={tile.title}
                  desc={tile.desc}
                  fileIcon={tile.fileIcon}
                  href={tile.title === "Upload Document"
                    ? "/UploadPage"
                    : undefined}
                />
              ))}
            </div>
          </div>

          <div className='homepage__content-columns'>
            <div className='homepage__quick-access-col'>
              <p className='homepage__section-heading'>Quick links</p>

              <div className='homepage__bottom-sub-columns'>
                <div className='homepage__subsection'>
                  <div className='homepage__subsection-header'>
                    <p className='homepage__subsection-title'>
                      Company Policies
                    </p>
                    <a
                      href='#company-policies'
                      className='homepage__see-all'
                    >
                      See all
                    </a>
                  </div>

                  <div className='homepage__sub-list'>
                    {COMPANY_POLICIES.map((item) => (
                      <QuickAccessItem
                        key={item.title}
                        title={item.title}
                        desc={item.desc}
                        fileIcon={item.fileIcon}
                      />
                    ))}
                  </div>
                </div>

                <div className='homepage__subsection'>
                  <div className='homepage__subsection-header'>
                    <p className='homepage__subsection-title'>SOPs</p>
                    <a
                      href='#sops'
                      className='homepage__see-all'
                    >
                      See all
                    </a>
                  </div>

                  <div className='homepage__sub-list'>
                    {SOPS.map((item) => (
                      <QuickAccessItem
                        key={item.title}
                        title={item.title}
                        desc={item.desc}
                        fileIcon={item.fileIcon}
                      />
                    ))}
                  </div>
                </div>

                <div className='homepage__subsection'>
                  <div className='homepage__subsection-header'>
                    <p className='homepage__subsection-title'>How-to Guides</p>
                    <a
                      href='#how-to-guides'
                      className='homepage__see-all'
                    >
                      See all
                    </a>
                  </div>

                  <div className='homepage__sub-list'>
                    {HOW_TO_GUIDES.map((item) => (
                      <QuickAccessItem
                        key={item.title}
                        title={item.title}
                        desc={item.desc}
                        fileIcon={item.fileIcon}
                      />
                    ))}
                  </div>
                </div>

                <div className='homepage__subsection'>
                  <div className='homepage__subsection-header'>
                    <p className='homepage__subsection-title'>IT Tickets</p>
                    <a
                      href='#it-tickets'
                      className='homepage__see-all'
                    >
                      See all
                    </a>
                  </div>

                  <div className='homepage__sub-list'>
                    {IT_TICKETS.map((item, idx) => (
                      <QuickAccessItem
                        key={`${item.title}-${idx}`}
                        title={item.title}
                        desc={item.desc}
                        fileIcon={item.fileIcon}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* <div className='homepage__pending-col'>
              <p className='homepage__section-heading'>
                Pending Review &amp; Publish
              </p>

              <div className='homepage__pending-tiles-row'>
                {PENDING_TILES.map((tile) => (
                  <PendingTile
                    key={tile.action}
                    amount={tile.amount}
                    action={tile.action}
                  />
                ))}
              </div>

              <div className='homepage__doc-review-list'>
                {DOC_REVIEWS.map((doc) => (
                  <DocReview
                    key={doc.title}
                    title={doc.title}
                    status={doc.status}
                    fileIcon={doc.fileIcon}
                  />
                ))}
              </div>
            </div> */}
            <PendingReviewPanel />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
