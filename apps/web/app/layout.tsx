import type { Metadata } from "next";

import "./global.css";

export const metadata: Metadata = {
  title: "Postamat Storefront",
  description: "Мобильная витрина покупки и восстановления заказов."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
