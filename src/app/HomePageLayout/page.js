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
    fileIcon: "/icons/department.png",
  },
  {
    title: "Upload Document",
    desc: "Submit new files",
    fileIcon: "/icons/upload.png",
  },
  {
    title: "Published Files",
    desc: "Browse approved files",
    fileIcon: "/icons/published.png",
  },
  {
    title: "My Drafts",
    desc: "Continue editing",
    fileIcon: "/icons/drafts.png",
  },
];

const RECENTLY_ACCESSED = [
  {
    title: "Employee Policy Manual",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/pdf.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/pdf.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
];

const GUIDES_AND_RESOURCES = [
  {
    title: "File Naming Conventions",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
  },
];

const COMPANY_POLICIES = [
  {
    title: "Employee Handbook",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/files/docx.svg",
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
          {/* Welcome & Account Section */}
          <div className='homepage__header-section'>
            <p className='homepage__welcome-title'>Welcome back! Staff Name!</p>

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

          {/* Search Bar & Filter/Search Controls */}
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

          {/* Action Tiles Row (Flexbox) */}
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

          {/* Main Content Split: Quick Access (Left) & Pending Review & Publish (Right) */}
          <div className='homepage__content-columns'>
            {/* Quick Access Column */}
            <div className='homepage__quick-access-col'>
              <p className='homepage__section-heading'>Quick Access</p>

              {/* Recently Accessed */}
              <div className='homepage__subsection'>
                <div className='homepage__subsection-header'>
                  <p className='homepage__subsection-title'>
                    Recently Accessed
                  </p>
                  <a
                    href='#recently-accessed'
                    className='homepage__see-all'
                  >
                    See all
                  </a>
                </div>

                <div className='homepage__quick-access-grid'>
                  {RECENTLY_ACCESSED.map((item, idx) => (
                    <QuickAccessItem
                      key={`${item.title}-${idx}`}
                      title={item.title}
                      desc={item.desc}
                      fileIcon={item.fileIcon}
                    />
                  ))}
                </div>
              </div>

              {/* Guides & Resources + Company Policies */}
              <div className='homepage__bottom-sub-columns'>
                <div className='homepage__subsection'>
                  <div className='homepage__subsection-header'>
                    <p className='homepage__subsection-title'>
                      Guides &amp; Resources
                    </p>
                    <a
                      href='#guides-and-resources'
                      className='homepage__see-all'
                    >
                      See all
                    </a>
                  </div>

                  <div className='homepage__sub-list'>
                    {GUIDES_AND_RESOURCES.map((item) => (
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
              </div>
            </div>

            {/* Pending Review & Publish Column */}
            <div className='homepage__pending-col'>
              <p className='homepage__section-heading'>
                Pending Review &amp; Publish
              </p>

              {/* Stat Tiles Row (Flexbox) */}
              <div className='homepage__pending-tiles-row'>
                {PENDING_TILES.map((tile) => (
                  <PendingTile
                    key={tile.action}
                    amount={tile.amount}
                    action={tile.action}
                  />
                ))}
              </div>

              {/* Document Review Cards Stack */}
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
