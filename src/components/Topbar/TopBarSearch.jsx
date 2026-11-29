import "./TopBarSearch.css";

export default function TopBarSearch() {

    return (
        <form className="topbar-search">

            <img
                className="topbar-search__icon"
                src="/icons/search.svg"
                alt=""
            />

            <input
                className="topbar-search__input"
                type="text"
                placeholder="Search document"
            />

            <select className="topbar-search__select">
                <option value="all">All departments</option>
                <option value="accounting">Accounting</option>
                <option value="tax">Tax</option>
                <option value="advisory">Advisory</option>
                <option value="bookkeeping">Bookkeeping</option>
                <option value="marketing">Marketing</option>
                <option value="hr">HR</option>
                <option value="innovation">Innovation</option>
                <option value="operations">Operations</option>
                <option value="us-personal">US Personal</option>
            </select>

            <button
                className="topbar-search__button"
                type="submit"
            >
                <img
                    src="/icons/arrow-right.svg"
                    alt="Search"
                />
            </button>

        </form>
    )

}