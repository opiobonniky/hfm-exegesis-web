import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useLoginPage } from "../hooks/useLoginPage";
import { tt } from "@/components/languages/hardcodedTranslate";

/** A processing page, not the login form. Only backend success enters the app. */
export default function GoogleCallback() {
  const { data } = useLoginPage();
  return (
    <main className="min-h-dvh flex items-center justify-center bg-background p-6" dir={data.isRtl ? "rtl" : "ltr"}>
      <div className="text-center space-y-4">
        {data.isGoogleLoading ? (
          <div role="status" className="space-y-4">
            <Loader2 aria-hidden="true" className="mx-auto size-8 animate-spin text-primary" />
            <h1 className="text-xl font-semibold">{tt("Completing Google sign-in…")}</h1>
          </div>
        ) : (
          <>
            <h1 className="text-xl font-semibold">{tt("Google sign-in could not be completed.")}</h1>
            <Link to="/login" className="inline-block text-primary underline">
              {tt("Return to sign in")}
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
