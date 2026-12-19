import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Política de privacidade — Secret Base" };

export default function PrivacyPage() {
  return <LegalPage doc="privacy" />;
}
