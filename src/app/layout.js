import { Geist, Geist_Mono } from "next/font/google";
import SessionProvider from "@/components/providers/SessionProvider";
import PusherProvider from "@/components/providers/PusherProvider";
import NotificationModal from "@/components/notifications/NotificationModal";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Plan & Play - Manager Portal",
  description: "Manage your indoor cricket arena bookings with Plan & Play",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SessionProvider>
          <PusherProvider>
            {children}
            <NotificationModal />
          </PusherProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
