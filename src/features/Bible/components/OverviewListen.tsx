import { proseTracks } from '@/hooks/proseTracks';
import { useMemo } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { useLanguage } from '@/components/languages/languageProvider';
import { tt } from '@/components/languages/hardcodedTranslate';
import type { BookPrologue } from '@/services/bookProloguesApi';

interface Props {
  bookName: string;
  prologue: BookPrologue;
  designation: string | null;
  onListen?: () => void;
}

function overviewTracks({ bookName, prologue: p, designation }: Props, language: string) {
  const lines = [
    p.title?.trim() || bookName, designation, p.author, p.dateWritten, p.locationWritten,
    p.summary, p.background,
    ...p.structure?.flatMap(section => [section.range, section.title, ...section.details ?? []]) ?? [],
    p.authorDetail, p.audience, p.purpose, p.lessons, ...p.applications ?? [],
    ...p.keyScripture?.flatMap(verse => [verse.reference, verse.text]) ?? [],
    p.keyTheme, ...p.mainThemes ?? [], ...p.keyPeople ?? [], ...p.keyVerses ?? [], p.christConnection,
  ];
  return proseTracks(lines, language);
}

export default function OverviewListen({ bookName, prologue, designation, onListen }: Props) {
  const { lang } = useLanguage();
  const tracks = useMemo(() => overviewTracks({ bookName, prologue, designation }, lang),
    [bookName, prologue, designation, lang]);
  const audio = useAudioPlayer({ opening: tracks[0]?.text, language: lang });
  const Icon = audio.isBuffering ? Loader2 : audio.isPlaying ? Square : Volume2;
  return <button type="button" aria-busy={audio.isBuffering}
    className="ms-auto inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold normal-case tracking-normal text-foreground hover:bg-muted"
    onClick={() => {
      if (audio.isPlaying) return audio.stopPlayback();
      onListen?.();
      audio.startPlayback(tracks);
    }}>
    <Icon aria-hidden size={17} className={audio.isBuffering ? 'animate-spin' : undefined} />
    {audio.isPlaying ? tt('Stop reading') : tt('Listen')}
  </button>;
}
