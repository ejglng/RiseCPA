import Image from "next/image";
import styles from "./page.module.css";

import ActionTile from "../components/ActionTile/ActionTile";

export default function Home() {
  return (
    <div>
      <ActionTile
        title='All Department'
        desc='Department files'
        fileIcon='/department.svg'
      />
    </div>
  );
}
