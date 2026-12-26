import React from "react";
import FaqAccordionList, { FaqDisplayItem } from "./FaqAccordionList";
import { getFaqs } from "@/lib/api/server/faqs";
import { withFallback } from "@/lib/api/server/fallback";
import type { FaqScope } from "@/lib/api/contracts";


interface GeneralQuestionsFAQProps {
  scope?: FaqScope;
}

export default async function GeneralQuestionsFAQ({
  scope = "general",
}: GeneralQuestionsFAQProps) {
  const cmsFaqs = await withFallback(getFaqs(scope), []);

  const displayItems: FaqDisplayItem[] = cmsFaqs.map((f) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
  }));

  if (displayItems.length === 0) {
    return null;
  }

  return (
    <section className="w-full py-8 md:py-16 bg-white">
      <div className="container max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="section-title">
            General Questions
          </h2>
          <p className="section-details max-w-xl mx-auto">
            We&apos;re committed to offering more than just products—we provide
            exceptional experiences.
          </p>
        </div>

        <FaqAccordionList items={displayItems} />
      </div>
    </section>
  );
}
