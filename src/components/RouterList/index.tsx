import { BrowserRouter, Routes, Route } from 'react-router';
import Album from '@/pages/album';
import Phone from '@/pages/phone';
import Footprint from '@/pages/footprint';

export default () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Album />} />
        <Route path="/photo/:id" element={<Phone />} />
        <Route path="/footprint" element={<Footprint />} />
      </Routes>
    </BrowserRouter>
  );
};
