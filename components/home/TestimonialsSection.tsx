import { getTestimonials } from "@/lib/api/server/testimonials";
import TestimonialsCarousel from "./TestimonialsCarousel";

export default async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) {
    return null;
  }
  return <TestimonialsCarousel testimonials={testimonials} />;
}
