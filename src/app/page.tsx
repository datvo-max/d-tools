import { Hero } from '@/components/home/Hero';
import { ToolSuitesSection } from '@/components/home/ToolSuitesSection';
import { AuthorSection } from '@/components/home/AuthorSection';
import { DonateSection } from '@/components/home/DonateSection';

export default function HomePage() {
  return (
    <>
      <Hero />
      <ToolSuitesSection />
      <AuthorSection />
      <DonateSection />
    </>
  );
}
