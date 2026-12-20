import "./globals.css";
export const metadata = {
  title: "RuangAjar • Portal Belajar",
  description: "Kelola tugas, kelas, dan ujian dari satu beranda.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
