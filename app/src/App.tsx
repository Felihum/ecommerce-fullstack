import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import AppRoutes from './routes/AppRoutes';
import Navbar from './components/Navbar/Navbar';
import { AuthProvider } from './modules/auth/context/auth.provider';
import "./App.css"

function App() {

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="main-div">
          <ScrollToTop />
          {/* <Navbar /> */}
          <AppRoutes />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;