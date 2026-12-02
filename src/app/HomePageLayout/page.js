"use client";

import React from "react";
import AppLayout from "../../components/AppLayout/AppLayout";
import SearchBar from "../../components/SearchBar/SearchBar";
import ActionTile from "../../components/ActionTile/ActionTile";
import PendingTile from "../../components/PendingTile/PendingTile";
import QuickAccessItem from "../../components/QuickAccessItem/QuickAccessItem";
import DocReview from "../../components/DocReview/DocReview";
// import DocDetails from "../../components/DocDetails/DocDetails";
import "./homepage.css";

const ACTION_TILES = [
  {
    title: "My Department",
    desc: "Department files",
    fileIcon: "/icons/department.svg",
  },
  {
    title: "Upload Document",
    desc: "Submit new files",
    fileIcon: "/icons/download.svg",
  },
  {
    title: "Published Files",
    desc: "Browse approved files",
    fileIcon: "/icons/publish.svg",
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
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "Vacation and Leave Policy",
    desc: "How to request vacation, sick days and other leave.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "Remote Work Policy",
    desc: "Who can work remotely, equipment and security expectations.",
    fileIcon: "/icons/files/docx.svg",
  },
];

const SOPS = [
  {
    title: "Accounts Payable Process",
    desc: "How invoices are approved and paid each week.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "Bank Reconciliation Procedure",
    desc: "Accounting-only steps for reconciling the firm's bank accounts.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "Month-end Close Process",
    desc: "Checklist and deadlines for closing the books each month.",
    fileIcon: "/icons/files/docx.svg",
  },
];

const HOW_TO_GUIDES = [
  {
    title: "IT Ticket Guide",
    desc: "How to raise an IT ticket and what to include.",
    fileIcon: "/icons/files/pdf.svg",
  },
  {
    title: "Document Organization Rules",
    desc: "Which folder each kind of document belongs in.",
    fileIcon: "/icons/files/pdf.svg",
  },
  {
    title: "Version Control Guidelines",
    desc: "When a change is minor or major, and how version numbers move.",
    fileIcon: "/icons/files/pdf.svg",
  },
];

const IT_TICKETS = [
  {
    title: "IT Ticket Guide",
    desc: "How to raise an IT ticket and what to include.",
    fileIcon: "/icons/files/pdf.svg",
  },
];

const PENDING_TILES = [
  {
    amount: "02",
    action: "In Review",
  },
  {
    amount: "04",
    action: "Ready to Publish",
  },
];

const DOC_REVIEWS = [
  {
    title: "Employee Policy Manual",
    status: "Pending Review",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "Expense Form v2",
    status: "Ready to Publish",
    fileIcon: "/icons/files/xlsx.svg",
  },
];

export default function AppLayoutTest() {
  function handleSearchSubmit({ query, folder }) {
    console.log("Search:", { query, folder });
  }

  return (
    <AppLayout>
      <div className='homepage__container'>
        <div className='homepage__content'>
          <div className='homepage__header-section'>
            <p className='homepage__welcome-title'>
              Welcome back! Manager / Admin Name!
            </p>

            <div className='homepage__account'>
              <img
                src='/avatar-placeholder.png'
                alt='Lidia Holloway'
                className='homepage__account-avatar'
              />
              <div className='homepage__account-info'>
                <p className='homepage__account-name'>Lidia Holloway</p>
                <p className='homepage__account-role'>Product Manager</p>
              </div>
            </div>
          </div>

          <div className='homepage__search-section'>
            <div className='homepage__searchbar-wrapper'>
              <SearchBar
                placeholder='Search document'
                showFolder={false}
                showButton={false}
                onSubmit={handleSearchSubmit}
              />
            </div>

            <div className='homepage__search-actions'>
              <button
                type='button'
                className='homepage__filter-btn'
              >
                <span
                  className='homepage__filter-icon'
                  aria-hidden='true'
                >
                  &#9776;
                </span>
                Filter
              </button>

              <button
                type='button'
                className='homepage__search-btn'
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

            <div className='homepage__pending-col'>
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
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
