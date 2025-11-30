import { BrowserRouter, Routes, Route } from 'react-router';
import Album from '@/pages/album';
import Phone from '@/pages/phone';

export default () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Album />} />
        <Route path="/photo/:id" element={<Phone />} />
      </Routes>
    </BrowserRouter>
  );
};
