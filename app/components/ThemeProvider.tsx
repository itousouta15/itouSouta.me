import { ReactNode } from "react";

// The site is dark-only; this just supplies the .root wrapper.
export default function ThemeProvider({ children }: { children: ReactNode }) {
  return <div className="root">{children}</div>;
}
