import { Suspense } from "react";
import type { Metadata } from "next";
import { Footer, Header, PageHeader } from "@/components/shared";
import { UnsubscribeConfirm } from "@/components/newsletter";

export const metadata: Metadata = {
  title: "Unsubscribe | KrikoTrip Newsletter",
  robots: { index: false, follow: false },
};

export default function NewsletterUnsubscribePage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      <Header />
      <main className="flex-1">
        <PageHeader
          title="Newsletter"
          subtitle="Manage your KrikoTrip newsletter subscription."
          breadcrumb="Unsubscribe"
          bgImage="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=80"
        />
        <section className="container py-12 sm:py-16">
          <div className="max-w-lg mx-auto bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs">
            <Suspense fallback={null}>
              <UnsubscribeConfirm />
            </Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
