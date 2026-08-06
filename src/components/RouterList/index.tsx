import { BrowserRouter, Routes, Route } from 'react-router';
import Album from '@/pages/album';
import Phone from '@/pages/phone';
import Footprint from '@/pages/footprint';
import Timeline from '@/pages/timeline';

export default () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Album />} />
        <Route path="/photo/:id" element={<Phone />} />
        <Route path="/footprint" element={<Footprint />} />
        <Route path="/timeline" element={<Timeline />} />
      </Routes>
    </BrowserRouter>
  );
};
