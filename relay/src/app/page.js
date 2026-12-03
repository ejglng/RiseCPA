import Image from "next/image";
import styles from "./page.module.css";
import SearchBar from "../../../src/components/search-bar-ej/SearchBar";

export default function Home() {
    return (
        <div>
            <SearchBar />
        </div>
    );
}
