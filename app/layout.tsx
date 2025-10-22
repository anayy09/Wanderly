import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wanderly - Your Gen Z Travel Advisor",
  description: "Get personalized travel itineraries powered by AI. Plan your perfect trip with smart destination recommendations, weather insights, and custom day-by-day plans.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
