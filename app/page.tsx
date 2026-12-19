import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import ProductMarquee from '@/components/ProductMarquee';
import Products from '@/components/Products';
import Services from '@/components/Services';
import Journey from '@/components/Journey';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import CursorGlow from '@/components/CursorGlow';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-clip">
      <CursorGlow />
      <Navigation />
      <Hero />
      <ProductMarquee />
      <Products />
      <Services />
      <Journey />
      <Contact />
      <Footer />
      <Chatbot />
    </main>
  );
}
