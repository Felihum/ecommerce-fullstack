import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import Footer from './components/Footer/Footer';
import ScrollToTop from './components/ScrollToTop';
import AppRoutes from './routes/AppRoutes';
import Navbar from './components/Navbar/Navbar';
import AuthModal from './components/AuthModal/AuthModal';
import { AuthProvider } from './modules/auth/context/auth.provider';

function App() {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <Navbar onOpenAuth={() => setAuthOpen(true)} />
        <AppRoutes onOpenAuth={() => setAuthOpen(true)} />
        <Footer />
        <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;