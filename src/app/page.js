import Image from "next/image";
import styles from "./page.module.css";

import QuickAccessItem from "../components/QuickAccessItem/QuickAccessItem";

export default function Home() {
  return (
    <div>
      <QuickAccessItem></QuickAccessItem>
    </div>
  );
}
