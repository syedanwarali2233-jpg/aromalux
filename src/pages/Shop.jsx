import { useState } from 'react';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';
import './Shop.css';

const categories = ['All', 'Luxury Oud', 'Floral Fragrance', 'Fresh Fragrance'];

export default function Shop() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredProducts =
    activeCategory === 'All'
      ? products
      : products.filter((product) => product.category === activeCategory);

  return (
    <div className="shop-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            The Collection
          </span>
          <h1 className="page-banner__title">Signature Perfumes</h1>
          <p className="page-banner__subtitle">
            Explore our three signature fragrances—Oud Royale, Velvet Rose, and
            Aqua Fresh—crafted in small batches for enduring elegance.
          </p>
        </div>
      </section>

      <section className="shop-content">
        <div className="container">
          <div className="shop-toolbar">
            <div
              className="shop-filters"
              role="group"
              aria-label="Filter fragrances by category"
            >
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`shop-filter-btn ${
                    activeCategory === category ? 'shop-filter-btn--active' : ''
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <p className="shop-count">
              Showing {filteredProducts.length} of {products.length} fragrances
            </p>
          </div>

          <div className="shop-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
