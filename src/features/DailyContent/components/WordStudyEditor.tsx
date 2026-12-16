import { useEffect, useId, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { tt } from '@/components/languages/hardcodedTranslate';
import { sendPostRequest } from '@/services/api';
import { hasInvalidStrongsIds, isEmptyStudy, requiredStudyFieldErrors, strongsTokens, studyFieldErrors, type StudyEntry } from '../helpers/editorContent';
import { useValidationFeedback } from '../hooks/useValidationFeedback';

export function WordStudyEditor({ value, onChange, showErrors = true, revealErrors = true, requireAll = false, rejectEmpty = false, previewHeadword = false }: { value: StudyEntry[]; onChange: (rows: StudyEntry[]) => void; showErrors?: boolean; revealErrors?: boolean; requireAll?: boolean; rejectEmpty?: boolean; previewHeadword?: boolean }) {
  const update = (index: number, patch: Partial<StudyEntry>) => onChange(value.map((row, i) => i === index ? { ...row, ...patch } : row));
  return <section className="space-y-3 rounded-xl border border-border p-4">
    <div><h3 className="text-sm font-semibold">{tt("Strong’s Concordance Word Study")}</h3>
      <p className="text-xs text-muted-foreground">{tt('Add each word separately. Enter a Hebrew (H) or Greek (G) ID and write its meaning in this passage.')}</p></div>
    {value.map((row, index) => <div key={index} className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
      <div className="flex items-center justify-between"><span className="text-xs font-semibold">{tt('Word')} {index + 1}</span>
        <div className="flex gap-1">{[-1, 1].map(dir => <Button key={dir} type="button" size="icon" variant="ghost" disabled={index + dir < 0 || index + dir >= value.length}
          aria-label={tt(dir < 0 ? 'Move word up' : 'Move word down')} onClick={() => { const next = [...value]; [next[index], next[index + dir]] = [next[index + dir], next[index]]; onChange(next); }}>
          {dir < 0 ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}</Button>)}
          <Button type="button" size="icon" variant="ghost" aria-label={tt('Remove word')} onClick={() => onChange(value.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>
      </div>
      <StudyFields row={row} showErrors={showErrors} revealErrors={revealErrors}
        requireAll={requireAll || rejectEmpty && isEmptyStudy(row)} previewHeadword={previewHeadword} onChange={patch => update(index, patch)} />
    </div>)}
    {!value.length && <p className="text-sm text-muted-foreground">{tt('No word studies added yet.')}</p>}
    <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, { surfaceText: '', strongsId: '', customDefinition: '' }])}><Plus className="mr-2 h-4 w-4" />{tt('Add word study')}</Button>
  </section>;
}

function StudyFields({ row, onChange, showErrors, revealErrors, requireAll, previewHeadword }: { row: StudyEntry; onChange: (patch: Partial<StudyEntry>) => void; showErrors: boolean; revealErrors: boolean; requireAll?: boolean; previewHeadword: boolean }) {
  const fieldId = useId();
  const feedback = useValidationFeedback();
  const errors = !showErrors
    ? { surfaceText: '', strongsId: '', customDefinition: '' }
    : requireAll
      ? requiredStudyFieldErrors(row)
      : studyFieldErrors(row);
  for (const key of Object.keys(errors) as (keyof typeof errors)[]) {
    if (!revealErrors && !feedback.visible(key, 'wordStudy')) errors[key] = '';
  }
  const fieldProps = (field: keyof typeof errors) => ({
    ...feedback.bind(field, 'wordStudy'),
    id: `${fieldId}-${field}`,
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `${fieldId}-${field}-error` : undefined,
    className: errors[field] ? 'border-destructive focus-visible:ring-destructive' : '',
  });
  const fieldError = (field: keyof typeof errors) => errors[field] &&
    <p id={`${fieldId}-${field}-error`} className="text-xs text-destructive">{tt(errors[field])}</p>;
  return <>
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-1 text-xs font-medium"><label htmlFor={`${fieldId}-surfaceText`}>{tt('Word / surface text')}</label><Input {...fieldProps('surfaceText')} value={row.surfaceText} onChange={e => onChange({ surfaceText: e.target.value })} placeholder={tt('e.g. Be still')} />{fieldError('surfaceText')}</div>
      <div className="space-y-1 text-xs font-medium"><label htmlFor={`${fieldId}-strongsId`}>{tt("Strong's ID")}</label><Input {...fieldProps('strongsId')} value={row.strongsId} onChange={e => onChange({ strongsId: e.target.value.toUpperCase() })} />{fieldError('strongsId')}</div>
    </div>
    {previewHeadword && <HeadwordPreview surfaceText={row.surfaceText} strongsId={row.strongsId} />}
    <div className="space-y-1 text-xs font-medium"><label htmlFor={`${fieldId}-customDefinition`}>{tt('Definition and contextual meaning')}</label><Textarea {...fieldProps('customDefinition')} value={row.customDefinition} rows={3} className={`resize-y ${fieldProps('customDefinition').className}`} onChange={e => onChange({ customDefinition: e.target.value })} placeholder={tt('Explain how this word is used in the selected passage.')} />{fieldError('customDefinition')}</div>
  </>;
}

function HeadwordPreview({ surfaceText, strongsId }: Pick<StudyEntry, 'surfaceText' | 'strongsId'>) {
  const ids = strongsTokens(strongsId);
  const canPreview = Boolean(surfaceText.trim()) && ids.length === 1 && !hasInvalidStrongsIds(strongsId)
    && !/[\p{Script=Hebrew}\p{Script=Greek}]/u.test(surfaceText);
  const id = ids[0];
  const [preview, setPreview] = useState<{ surfaceText: string; id: string; completed: string }>();
  useEffect(() => {
    if (!canPreview) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const response = await sendPostRequest<{ surfaceText: string | null }>(
          'bible', 'preview-word-study-headword', { surfaceText, strongsId: id }, { includeLanguage: false },
        );
        if (active && response.returnCode === 200 && response.returnData?.surfaceText) {
          setPreview({ surfaceText, id, completed: response.returnData.surfaceText });
        }
      } catch { /* The backend completes eligible headings even without a preview. */ }
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [canPreview, id, surfaceText]);
  if (!canPreview || preview?.id !== id || preview.surfaceText !== surfaceText) return null;
  return <p className="text-xs text-muted-foreground" aria-live="polite">
    {tt('Will save as:')} <bdi className="font-medium text-foreground">{preview.completed}</bdi>
  </p>;
}
