import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function PublicShell({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col bg-surface-soft">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}