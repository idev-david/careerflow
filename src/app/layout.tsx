import type { Metadata } from "next";
import "./globals.css";

const title = "Careerflow — AI Resume Tailoring & Job Application Workspace";
const description =
  "Upload your CV, match real experience against job descriptions, and generate tailored resumes and cover letters without inventing facts.";

export const metadata: Metadata = {
  metadataBase: new URL("https://idavid.dev"),
  title,
  description,
  icons: {
    icon: "/careerflow/careerflow-mark.svg",
    shortcut: "/careerflow/careerflow-mark.svg",
  },
  openGraph: {
    type: "website",
    siteName: "Careerflow",
    url: "https://idavid.dev/careerflow",
    title,
    description,
    images: [
      {
        url: "/careerflow/og-image.jpg",
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/careerflow/og-image.jpg"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
