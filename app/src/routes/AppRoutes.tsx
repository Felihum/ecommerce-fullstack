import React from 'react';
import { Route, Routes, useParams } from 'react-router-dom';
import BookDetailsPage from '../pages/BookDetailsPage/BookDetailsPage';
import Home from '../pages/Home/Home';
import QuemSomos from '../pages/FooterPages/QuemSomos';
import TermosDeUso from '../pages/FooterPages/TermosDeUso';
import Privacidade from '../pages/FooterPages/Privacidade';
import ExplorePage from '../pages/ExplorePage/ExplorePage';
import MyLibraryPage from '../pages/MyLibraryPage/MyLibraryPage';
import ReaderPage from '../pages/ReaderPage/ReaderPage';
import AdminImportPage from '../pages/AdminImportPage/AdminImportPage';

type AppRoutesProps = {
  onOpenAuth?: () => void;
};

function BookDetailsRoute() {
  const { id } = useParams<{ id: string }>();

  return <BookDetailsPage bookId={id} />;
}

function AppRoutes({ onOpenAuth }: AppRoutesProps) {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/books/:id" element={<BookDetailsRoute />} />
      <Route path="/quem-somos" element={<QuemSomos />} />
      <Route path="/termos" element={<TermosDeUso />} />
      <Route path="/privacidade" element={<Privacidade />} />
      {/* <Route path="/explorar" element={<ExplorePage />} /> */}
      <Route path="/library" element={<MyLibraryPage />} />
      <Route path="/reader/:purchaseId" element={<ReaderPage />} />
      <Route path="/admin/importar" element={<AdminImportPage />} />
    </Routes>
  );
}

export default AppRoutes;