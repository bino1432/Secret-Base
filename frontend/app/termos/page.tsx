import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Termos de uso — Secret Base" };

export default function TermsPage() {
  return <LegalPage doc="terms" />;
}
