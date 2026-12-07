import type { Metadata } from "next";
import { Suspense } from "react";
import { Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/shared/AuthContext";
import { SettingsProvider } from "@/components/shared/SettingsContext";
import { SiteNavigationProvider } from "@/components/shared/SiteNavigationContext";
import { getSettings } from "@/lib/api/server/settings";
import { getAllDestinations } from "@/lib/api/server/destinations";
import { getTravelThemes } from "@/lib/api/server/themes";
import { toNavDestination, toNavTheme } from "@/lib/navigation";
import RequestCallbackWidget from "@/components/shared/RequestCallbackWidget";
import TravelAssistantWidget from "@/components/shared/TravelAssistantWidget";
import ProfileCompletionPrompt from "@/components/shared/ProfileCompletionPrompt";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KrikoTrip - All-in-one Travel Booking",
  description: "Find Your Perfect Tour Package with KrikoTrip",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, destinations, themes] = await Promise.all([
    getSettings(),
    getAllDestinations(),
    getTravelThemes(),
  ]);
  const navigation = {
    destinations: destinations.map(toNavDestination),
    themes: themes.map(toNavTheme),
  };

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${poppins.className} h-full antialiased scroll-smooth`}
    >
      <body className={`${poppins.className} min-h-full flex flex-col font-sans antialiased`}>
        <AuthProvider>
          <SettingsProvider settings={settings}>
            <SiteNavigationProvider navigation={navigation}>
              {children}
              <Suspense fallback={null}>
                <RequestCallbackWidget />
              </Suspense>
              <Suspense fallback={null}>
                <TravelAssistantWidget />
              </Suspense>
              <Suspense fallback={null}>
                <ProfileCompletionPrompt />
              </Suspense>
            </SiteNavigationProvider>
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
