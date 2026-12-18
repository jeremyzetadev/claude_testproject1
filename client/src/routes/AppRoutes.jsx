import { Routes, Route } from 'react-router-dom';
import GroceryListPage from '../pages/GroceryListPage.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import SentPage from '../pages/SentPage.jsx';
import StatusPage from '../pages/StatusPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<GroceryListPage />} />
      <Route path="/sent" element={<SentPage />} />
      <Route path="/status" element={<StatusPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
