import { AuthLoadingSpinner } from "./AuthLoadingSpinner";
import googleIcon from "@/assets/icons/google-icon.svg";
import { StableLoadingContent } from "@/components/ui/StableLoadingContent";

interface RegisterGoogleButtonProps {
  label: string;
  isLoading: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function RegisterGoogleButton({ label, isLoading, disabled, onClick }: RegisterGoogleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading || disabled}
      className="flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 text-sm font-bold transition-all hover:bg-muted disabled:opacity-50"
    >
      <StableLoadingContent
        loading={isLoading}
        idle={<><img src={googleIcon} alt="" className="size-5 shrink-0" /><span>{label}</span></>}
        pending={<AuthLoadingSpinner />}
        className="gap-3"
      />
    </button>
  );
}
