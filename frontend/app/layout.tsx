import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import ThemeSync from "@/components/ThemeSync";
import { STORAGE_KEY } from "@/lib/data";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Secret Base — gestão de tarefas",
  description:
    "Crie projetos, monte quadros com as colunas do seu jeito e arraste cada tarefa conforme o trabalho avança.",
};

// Aplica o tema e o idioma salvos antes da primeira pintura, evitando o "piscar" do tema claro.
const preferencesScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)})||"{}");var d=document.documentElement;if(s.theme==="dark")d.dataset.theme="dark";d.lang=s.lang==="en"?"en":s.lang==="es"?"es":"pt-BR";}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body className="min-h-full">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
