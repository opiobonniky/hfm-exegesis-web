import { useLocation } from "react-router-dom";
import { AdminPageContent } from "../components/AdminPageContent";
import { LabStudyDetailContent } from "../components/LabStudyDetailContent";
import { useAdminLabStudyDetail } from "../hooks/useAdminLabStudyDetail";

export default function AdminLabStudyDetail() {
  const { key } = useLocation();
  return <StudyDetail key={key} />;
}

function StudyDetail() {
  const model = useAdminLabStudyDetail();
  return <AdminPageContent className="space-y-5"><LabStudyDetailContent {...model} /></AdminPageContent>;
}
