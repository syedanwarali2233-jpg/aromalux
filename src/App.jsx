
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import CartToast from './components/CartToast';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';

import About from './pages/About';
import AdminOrders from './pages/AdminOrders';
import AdminLogin from './pages/AdminLogin';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import Home from './pages/Home';
import OrderSuccess from './pages/OrderSuccess';
import ProductDetail from './pages/ProductDetail';
import Shop from './pages/Shop';

function ProtectedAdmin({ children }) {
  const token = localStorage.getItem('aromalux_admin_token');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="app-shell">
        <ScrollToTop />

        <Routes>
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          <Route
            path="/admin/orders"
            element={
              <ProtectedAdmin>
                <AdminOrders />
              </ProtectedAdmin>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/admin/login" replace />}
          />
        </Routes>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <ScrollToTop />
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
      <CartToast />
    </div>
  );
}
