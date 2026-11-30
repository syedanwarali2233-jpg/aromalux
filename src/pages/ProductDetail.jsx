import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { getProductBySlug, getRelatedProducts } from '../data/products';
import './ProductDetail.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, startBuyNow } = useCart();

  const product = getProductBySlug(slug);
  const relatedProducts = getRelatedProducts(slug);

  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setImageError(false);
  }, [slug]);

  if (!product) {
    return (
      <section className="pdp-not-found">
        <div className="container">
          <h1>Fragrance Not Found</h1>
          <p>
            The fragrance you requested is unavailable. Explore our signature
            perfume collection below.
          </p>
          <Link to="/shop" className="btn btn-dark">
            Back to Shop
          </Link>
        </div>
      </section>
    );
  }

  function handleDecrease() {
    setQuantity((prev) => Math.max(1, prev - 1));
  }

  function handleIncrease() {
    setQuantity((prev) => Math.min(10, prev + 1));
  }

  function handleAddToCart() {
    addToCart(product, quantity);
  }

  function handleBuyNow() {
    startBuyNow(product, quantity);
    navigate('/checkout');
  }

  return (
    <div className="pdp-page">
      <div className="container">
        <div className="pdp-breadcrumb">
          <Link to="/shop" className="pdp-back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>
        </div>

        <section className="pdp-main">
          <div className="pdp-gallery">
            <div className="pdp-image-frame">
              {!imageError ? (
                <img
                  src={product.image}
                  alt={`${product.name} — ${product.category}`}
                  className="pdp-image"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="pdp-fallback">
                  <Sparkles size={36} strokeWidth={1.5} />
                  <span>{product.name}</span>
                </div>
              )}
            </div>
          </div>

          <div className="pdp-purchase-module">
            <div className="pdp-meta">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.volume}</span>
            </div>

            <h1 className="pdp-title display-heading">{product.name}</h1>

            <p className="pdp-price tabular-price">{product.formattedPrice}</p>
            <p className="pdp-tax-note">
              Inclusive of all taxes · Free delivery on orders ₹1,200+
            </p>

            <p className="pdp-description">{product.detailedDescription}</p>

            <div className="pdp-notes">
              <h2 className="pdp-subheading">Olfactory Pyramid</h2>
              <dl className="pdp-notes-list">
                <div className="pdp-notes-row">
                  <dt>Top Notes</dt>
                  <dd>{product.notes.top}</dd>
                </div>
                <div className="pdp-notes-row">
                  <dt>Heart Notes</dt>
                  <dd>{product.notes.heart}</dd>
                </div>
                <div className="pdp-notes-row">
                  <dt>Base Notes</dt>
                  <dd>{product.notes.base}</dd>
                </div>
              </dl>
            </div>

            <div className="pdp-controls">
              <div className="pdp-quantity-wrap">
                <span className="pdp-qty-label">Quantity</span>
                <div className="pdp-quantity-stepper">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    className="pdp-qty-btn"
                    onClick={handleDecrease}
                    disabled={quantity <= 1}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="pdp-qty-value tabular-price">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    className="pdp-qty-btn"
                    onClick={handleIncrease}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="pdp-cta-group">
                <button
                  type="button"
                  className="btn btn-dark pdp-cta-btn"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  className="btn btn-gold pdp-cta-btn"
                  onClick={handleBuyNow}
                >
                  Buy Now
                </button>
              </div>
            </div>

            <div className="pdp-features">
              <h2 className="pdp-subheading">Product Features</h2>
              <ul className="pdp-features-list">
                {product.features.map((feature) => (
                  <li key={feature} className="pdp-feature-item">
                    <Check size={16} className="pdp-feature-icon" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="pdp-related">
          <div className="pdp-related__header">
            <span className="section-kicker">Complete Your Wardrobe</span>
            <h2 className="section-title">Related Fragrances</h2>
          </div>

          <div className="pdp-related__grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
