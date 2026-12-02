import Image from "next/image";
import styles from "./page.module.css";

import DocReview from "../components/DocReview/DocReview";

export default function Home() {
  return (
    <div>
      <DocReview
        title='Employee Policy Manual'
        status='Pending Review'
        fileIcon='/icons/files/pdf.svg'
      ></DocReview>
    </div>
  );
}
