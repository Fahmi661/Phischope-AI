import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import Home from './pages/Home';
import Detect from './pages/Detect';
import VisualMap from './pages/Map';
import Edu from './pages/Edu';

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key="layout">
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="detect" element={<Detect />} />
          <Route path="map" element={<VisualMap />} />
          <Route path="edu" element={<Edu />} />
          <Route path="login" element={<Navigate to="/" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
