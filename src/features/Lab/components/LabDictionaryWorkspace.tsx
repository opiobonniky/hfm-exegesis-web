import type { ReactNode } from "react";

interface LabDictionaryWorkspaceProps {
  children: ReactNode;
}

export function LabDictionaryWorkspace({ children }: LabDictionaryWorkspaceProps) {
  return (
    <main className="flex-1 overflow-y-auto">
      <section className="max-w-2xl mx-auto w-full px-4 sm:px-6 py-4 pb-16">
        {children}
      </section>
    </main>
  );
}
