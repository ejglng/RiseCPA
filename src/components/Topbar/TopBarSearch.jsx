"use client";

import { useState } from "react";
import {
    getDepartments,
    searchDocuments,
} from "../../../relay/src/data/dataLayer";
import "./TopBarSearch.css";

export default function TopBarSearch() {
    const [keyword, setKeyword] = useState("");
    const [department, setDepartment] = useState("all");

    function handleSubmit(event) {
        event.preventDefault();

        console.log(keyword);
        console.log(department);
    }

    return (
        <form
            className='topbar-search'
            onSubmit={handleSubmit}
        >
            <img
                className='topbar-search__icon'
                src='/icons/search.svg'
                alt=''
            />

            <input
                className='topbar-search__input'
                type='text'
                placeholder='Search document'
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
            />

            <select
                className='topbar-search__select'
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
            >
                <option value='all'>All departments</option>
                <option value='accounting'>Accounting</option>
                <option value='tax'>Tax</option>
                <option value='advisory'>Advisory</option>
                <option value='bookkeeping'>Bookkeeping</option>
                <option value='marketing'>Marketing</option>
                <option value='hr'>HR</option>
                <option value='innovation'>Innovation</option>
                <option value='operations'>Operations</option>
                <option value='us-personal'>US Personal</option>
            </select>

            <button
                className='topbar-search__button'
                type='submit'
            >
                <img
                    src='/icons/arrow-right.svg'
                    alt='Search'
                />
            </button>
        </form>
    );
}
