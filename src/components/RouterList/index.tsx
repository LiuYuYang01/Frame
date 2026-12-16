import { BrowserRouter, Routes, Route } from 'react-router';
import Album from '@/pages/album';
import Phone from '@/pages/phone';
import Footprint from '@/pages/footprint';
import Favorites from '@/pages/favorites';

export default () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Favorites />} />
        <Route path="/album" element={<Album />} />
        <Route path="/photo/:id" element={<Phone />} />
        <Route path="/footprint" element={<Footprint />} />
      </Routes>
    </BrowserRouter>
  );
};
