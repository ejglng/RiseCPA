"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "../../../components/AppLayout/AppLayout";
import SearchBar from "../../../components/SearchBar/SearchBar";
import ActionTile from "../../../components/ActionTile/ActionTile";
import PendingTile from "../../../components/PendingTile/PendingTile";
import QuickAccessItem from "../../../components/QuickAccessItem/QuickAccessItem";
import DocReview from "../../../components/DocReview/DocReview";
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

const RECENTLY_ACCESSED = [
  {
    title: "Employee Policy Manual",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-pdf.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-pdf.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "2026 Operations Budget",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
];

const GUIDES_AND_RESOURCES = [
  {
    title: "File Naming Conventions",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
  },
];

const COMPANY_POLICIES = [
  {
    title: "Employee Handbook",
    desc: "Description goes here. Two rows maximum.",
    fileIcon: "/icons/file-word.svg",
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
    fileIcon: "/icons/file-word.svg",
  },
  {
    title: "Expense Form v2",
    status: "Ready to Publish",
    fileIcon: "/icons/file-excel.svg",
  },
];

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
          {/* Welcome & Account Section */}
          <HomepageHeader />

          {/* Search Bar & Filter/Search Controls */}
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

          {/* Action Tiles Row (Flexbox) */}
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
