import type { Metadata } from "next";
import { Suspense } from "react";
import BoardScreen from "@/components/board/BoardScreen";

export const metadata: Metadata = { title: "Quadro do projeto — Secret Base" };

export default function BoardPage() {
  // O id do projeto só é conhecido na requisição; com Cache Components o useParams precisa de Suspense.
  return (
    <Suspense fallback={null}>
      <BoardScreen />
    </Suspense>
  );
}
