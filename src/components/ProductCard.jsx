import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart, startBuyNow } = useCart();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  function handleBuyNow() {
    startBuyNow(product, 1);
    navigate('/checkout');
  }

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card__media">
        {!imageError ? (
          <img
            src={product.image}
            alt={`${product.name} luxury perfume bottle`}
            className="product-card__image"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="product-card__fallback" aria-label={product.name}>
            <Sparkles size={28} strokeWidth={1.5} />
            <span>{product.name}</span>
          </div>
        )}
      </Link>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>100 ml</span>
        </div>

        <div className="product-card__header">
          <h3 className="product-card__title">
            <Link to={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <span className="product-card__price tabular-price">
            {product.formattedPrice}
          </span>
        </div>

        <p className="product-card__desc">{product.shortDescription}</p>

        <div className="product-card__actions">
          <div className="product-card__primary-row">
            <button
              type="button"
              className="btn btn-dark product-card__btn"
              onClick={() => addToCart(product, 1)}
            >
              Add to Cart
            </button>
            <button
              type="button"
              className="btn btn-gold product-card__btn"
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
          </div>
          <Link
            to={`/product/${product.slug}`}
            className="btn btn-outline product-card__details-btn"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
