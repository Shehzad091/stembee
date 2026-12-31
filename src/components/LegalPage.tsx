import type { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

/** Shared layout for the privacy policy and terms of service. */
const LegalPage = ({ title, updated, children }: { title: string; updated: string; children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background">
    <Navigation />
    <main className="container mx-auto w-full max-w-3xl flex-grow px-4 py-12">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>
      <div className="mt-8 space-y-6 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </main>
    <Footer />
  </div>
);

export default LegalPage;
