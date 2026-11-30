import { Link } from 'react-router-dom';
import { products } from '../data/products';
import './Footer.css';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__logo">
              AromaLux
            </Link>
            <p className="footer__description">
              Fine luxury perfumery blending rare botanicals, aged oud resins,
              and modern craftsmanship into enduring signature scents.
            </p>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Signature Collection</h3>
            <ul className="footer__list">
              {products.map((product) => (
                <li key={product.id}>
                  <Link to={`/product/${product.slug}`} className="footer__link">
                    {product.name} — {product.formattedPrice}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Explore</h3>
            <ul className="footer__list">
              <li>
                <Link to="/" className="footer__link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="footer__link">
                  Shop Perfumes
                </Link>
              </li>
              <li>
                <Link to="/about" className="footer__link">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer__link">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h3 className="footer__heading">Atelier &amp; Care</h3>
            <ul className="footer__list">
              <li>
                <Link to="/cart" className="footer__link">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="footer__link">
                  Checkout &amp; Delivery
                </Link>
              </li>
              <li>
                <span className="footer__meta">concierge@aromalux.in</span>
              </li>
              <li>
                <span className="footer__meta">Mumbai · New Delhi · Bengaluru</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            © {currentYear} AromaLux Parfums. All rights reserved.
          </p>
          <p className="footer__tagline">
            Crafted in small batches · Free delivery on orders ₹1,200+
          </p>
        </div>
      </div>
    </footer>
  );
}
