import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedClarity — Clinical Lab & Discharge AI Copilot",
  description:
    "Transform complex lab results and hospital discharge summaries into calm, visual biomarker gauges, medication safety checks, and personalized care plans."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f6f5f0] font-sans text-[#142029] antialiased">
        {children}
      </body>
    </html>
  );
}
