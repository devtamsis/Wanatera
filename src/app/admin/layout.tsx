import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ruang Pengelolaan Internal",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#F4F2EC] text-[#1B2822]">{children}</div>;
}
