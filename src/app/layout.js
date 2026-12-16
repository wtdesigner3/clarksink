export const metadata = {
  title: 'Clark Sinks | Empyrean Sinks',
  description: 'Premium Kitchen Sinks, Sanitaryware & Plumbing Solutions',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
