import Image from "next/image";
import styles from "./page.module.css";

import PendingTile from "../components/PendingTile/PendingTile";

export default function Home() {
  return (
    <div>
      <PendingTile
        amount='5'
        action='To Review'
      ></PendingTile>
    </div>
  );
}
