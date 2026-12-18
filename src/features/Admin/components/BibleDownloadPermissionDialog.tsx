import { tt } from '@/components/languages/hardcodedTranslate';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { BibleDownloadPermissionDialogProps } from '../types';

export function BibleDownloadPermissionDialog({ edition, onCancel, onConfirm }: BibleDownloadPermissionDialogProps) {
  return (
    <Dialog open={Boolean(edition)} onOpenChange={open => { if (!open) onCancel(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{tt('Confirm download permission')}</DialogTitle>
          <DialogDescription>
            {edition?.name}: {tt('Enable downloads only if your license permits public distribution of the complete Bible edition.')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>{tt('Cancel')}</Button>
          <Button onClick={onConfirm}>{tt('Confirm permission and enable')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
