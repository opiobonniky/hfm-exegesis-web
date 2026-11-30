import type { ReactNode } from "react";

interface LabHomeWorkspaceProps {
  children: ReactNode;
}

export function LabHomeWorkspace({ children }: LabHomeWorkspaceProps) {
  return <main className="flex-1 overflow-y-auto">{children}</main>;
}
