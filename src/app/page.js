import Image from "next/image";
import styles from "./page.module.css";
import DocDetails from "../components/DocDetails/DocDetails";
import fileDetails from "../components/fileDetails.json";

export default function Home() {
  return (
    <div>
      <DocDetails
        title='Employee Handbook'
        fileName='HR_Policy_EmployeeHandbook_v7_2025-11'
        fileIcon='/icons/files/pdf.svg'
        versionTag='v7'
        categoryTag='Policy'
        desc='Firm policies, conduct, benefits and time off for every employee.'
        details={fileDetails}
      />
    </div>
  );
}
