// Login — thin compositor using a page hook and focused render components
import { useLoginPage } from "../hooks/useLoginPage";
import { LoginBrandedPanel, LoginFormContent } from "../components";

export default function Login() {
  const { data, actions } = useLoginPage();
  const p = { ...data, ...actions };

  return (
    <div
      className="flex min-h-dvh flex-col bg-background md:flex-row md:bg-card"
      dir={p.isRtl ? "rtl" : "ltr"}
    >
      <LoginBrandedPanel
        taglineStart={p.taglineStart}
        taglineEnd={p.taglineEnd}
        wordLabel={p.wordLabel}
        quote={p.quote}
        attribution={p.attribution}
      />
      <LoginFormContent p={p} />
    </div>
  );
}
