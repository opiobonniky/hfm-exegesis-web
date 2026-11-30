import { useRef, useState, type ChangeEvent } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <section aria-busy={busy} className="flex min-h-32 justify-center py-4">
      {photo ? (
        <div className="relative size-48 max-w-full">
          <img src={photo} alt={tt("Profile photo preview")} className="size-full rounded-full object-cover" />
          <button
            type="button"
            aria-label={tt("Remove photo")}
            disabled={busy}
            onClick={() => void onChoose(null)}
            className="onboarding-photo-remove absolute bottom-0 end-0 grid size-11 place-items-center border border-border bg-background text-destructive disabled:opacity-50"
          >
            <Trash2 className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="link" disabled={busy} className="min-h-11 gap-2 self-center font-bold text-primary">
              <ImagePlus className="size-5" aria-hidden="true" />
              {tt("Choose profile photo")}
            </Button>
          </DialogTrigger>
          <DialogContent className="w-11/12 max-w-sm sm:rounded-none">
            <DialogTitle>{tt("Choose profile photo")}</DialogTitle>
            <DialogDescription>{tt("JPEG, PNG or WebP · Up to 5 MB")}</DialogDescription>
            <div className="grid gap-2">
              <Button variant="outline" className="min-h-11 justify-start gap-3 rounded-none" onClick={() => {
                cameraInput.current?.click();
                setOpen(false);
              }}>
                <Camera className="size-5" aria-hidden="true" />
                {tt("Camera")}
              </Button>
              <Button variant="outline" className="min-h-11 justify-start gap-3 rounded-none" onClick={() => {
                deviceInput.current?.click();
                setOpen(false);
              }}>
                <ImagePlus className="size-5" aria-hidden="true" />
                {tt("Choose from device")}
              </Button>
              <DialogClose asChild><Button variant="ghost">{tt("Cancel")}</Button></DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      )}
      <input ref={cameraInput} type="file" accept="image/jpeg,image/png,image/webp" capture="user" hidden onChange={onChange} />
      <input ref={deviceInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onChange} />
    </section>
  );
}
