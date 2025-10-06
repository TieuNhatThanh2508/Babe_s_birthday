export const metadata = { title: "Birthday Desktop", description: "Mini puzzle for my love" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        {children}
      </body>
    </html>
  );
}