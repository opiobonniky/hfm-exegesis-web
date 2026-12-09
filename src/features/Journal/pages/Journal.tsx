import { JournalListPageLayout } from "../components/JournalListPageLayout";
import { useJournalPageFull } from "../hooks/useJournalPageFull";
import { Gate } from "@/components/Gate";

function JournalContent() {
  const { data, actions } = useJournalPageFull();

  return <JournalListPageLayout page={{ ...data, ...actions }} />;
}

export default function Journal() {
  return <Gate><JournalContent /></Gate>;
}
