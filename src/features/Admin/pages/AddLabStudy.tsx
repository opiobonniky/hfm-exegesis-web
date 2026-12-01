import { useLocation } from "react-router-dom";
import { AdminPageContent } from "../components/AdminPageContent";
import { LabStudyEditorContent } from "../components/LabStudyEditorContent";

export default function AddLabStudy() {
  const { key } = useLocation();
  return <AdminPageContent className="space-y-5"><LabStudyEditorContent key={key} /></AdminPageContent>;
}
