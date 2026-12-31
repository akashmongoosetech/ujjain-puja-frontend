import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../header/Header';
import { Footer } from '../footer/Footer';
import { ToastContainer } from '../common/ToastContainer';
import { BackToTop } from '../common/BackToTop';
import { ChatbotWidget } from '../chatbot/ChatbotWidget';

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#35251D]">
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      <ChatbotWidget />
      <ToastContainer />
    </div>
  );
}
