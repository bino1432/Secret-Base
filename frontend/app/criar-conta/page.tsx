import type { Metadata } from "next";
import SignupScreen from "@/components/auth/SignupScreen";

export const metadata: Metadata = { title: "Criar conta — Secret Base" };

export default function SignupPage() {
  return <SignupScreen />;
}
