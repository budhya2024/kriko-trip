import { getTestimonials } from "@/lib/api/server/testimonials";
import { withFallback } from "@/lib/api/server/fallback";
import TestimonialsCarousel from "./TestimonialsCarousel";

export default async function TestimonialsSection() {
  const testimonials = await withFallback(getTestimonials(), []);
  if (testimonials.length === 0) {
    return null;
  }
  return <TestimonialsCarousel testimonials={testimonials} />;
}
