export const metadata = {
  title: "Ugly Trees in a Beautiful Forest",
  description: "Generative art: an ugly trees in a beautiful forest.",
};

import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
