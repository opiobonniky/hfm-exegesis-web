import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { tt } from "@/components/languages/hardcodedTranslate";

export function LoadMoreWords({ loading, onLoad }: { loading: boolean; onLoad: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const load = useRef(onLoad);
  load.current = onLoad;
  useEffect(() => {
    if (loading || !button.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        load.current();
      }
    });
    observer.observe(button.current);
    return () => observer.disconnect();
  }, [loading]);
  return <Button ref={button} type="button" variant="outline" className="w-full" disabled={loading} onClick={onLoad}>
    {tt(loading ? "Loading words…" : "Load More")}
  </Button>;
}
