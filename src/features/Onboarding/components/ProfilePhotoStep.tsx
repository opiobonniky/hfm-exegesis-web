import { useRef, useState, type ChangeEvent } from "react";
import { Camera, ImagePlus, Trash2, UserRound } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { tt } from "@/components/languages/hardcodedTranslate";

type Props = {
  photo: string | null;
  busy: boolean;
  onChoose: (file: File | null) => Promise<void>;
};

export function ProfilePhotoStep({ photo, busy, onChoose }: Props) {
  const cameraInput = useRef<HTMLInputElement>(null);
  const deviceInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void onChoose(file);
  };

  return (
    <section aria-busy={busy} className="app-photo-step">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button type="button" disabled={busy} className="app-photo-picker">
            <span className="app-photo-avatar-wrap">
              {photo
                ? <img src={photo} alt={tt("Profile photo preview")} className="app-photo-avatar" />
                : <span className="app-photo-avatar app-photo-placeholder"><UserRound size={58} fill="currentColor" aria-hidden="true" /></span>}
              <span className="app-photo-camera"><Camera size={16} aria-hidden="true" /></span>
            </span>
            <span className="app-photo-copy">
              <span className="app-photo-title">{tt(photo ? "Change profile photo" : "Upload profile picture")}</span>
              {!photo && <span className="app-photo-sub">{tt("Optional · You can add this later.")}</span>}
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className="w-11/12 max-w-sm">
          <DialogTitle>{tt("Choose profile photo")}</DialogTitle>
          <DialogDescription>{tt("JPEG, PNG or WebP · Up to 5 MB")}</DialogDescription>
          <div className="grid gap-2">
            <button type="button" className="app-dialog-choice" onClick={() => {
              cameraInput.current?.click();
              setOpen(false);
            }}>
              <Camera className="size-5" aria-hidden="true" />
              {tt("Camera")}
            </button>
            <button type="button" className="app-dialog-choice" onClick={() => {
              deviceInput.current?.click();
              setOpen(false);
            }}>
              <ImagePlus className="size-5" aria-hidden="true" />
              {tt("Choose from device")}
            </button>
            <DialogClose asChild>
              <button type="button" className="app-dialog-cancel">{tt("Cancel")}</button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      {photo && (
        <button type="button" aria-label={tt("Remove photo")} disabled={busy}
          onClick={() => void onChoose(null)} className="app-photo-remove">
          <Trash2 className="size-5" aria-hidden="true" />
        </button>
      )}
      <input ref={cameraInput} type="file" accept="image/jpeg,image/png,image/webp" capture="user" hidden onChange={onChange} />
      <input ref={deviceInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onChange} />
    </section>
  );
}
