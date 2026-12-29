export const metadata = {
  title: 'Clark Sinks | Empyrean Sinks',
  description: 'Premium Kitchen Sinks, Sanitaryware & Plumbing Solutions',
  icons: {
    icon: '/uploads/favicon.png',
    shortcut: '/uploads/favicon.png',
    apple: '/uploads/favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
