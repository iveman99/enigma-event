"use client";
import "@/app/enigma2/typography.css";
import { AuthProvider } from "@/lib/authContext";

export default function TerminalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="enigma2-type">
      <AuthProvider>{children}</AuthProvider>
    </div>
  );
}
