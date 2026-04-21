import './globals.css';

export const metadata = {
  title: 'claire',
  description: 'Trend intelligence SaaS for teams building products around credible market shifts.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
