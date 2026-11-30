import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { products } from '../data/products';
import './Home.css';

const pillars = [
  {
    number: '01.',
    title: 'High Extrait Concentration',
    description:
      'Formulated with 18% to 22% fine perfume oils so every spray evolves gracefully across 8 to 12 hours on skin.',
  },
  {
    number: '02.',
    title: 'Rare Botanical Sourcing',
    description:
      'We pair aged Cambodian oud, hand-harvested Damask rose petals, and cold-pressed Calabrian bergamot in every batch.',
  },
  {
    number: '03.',
    title: 'Hand-Finished Flacons',
    description:
      'Thick optical-grade crystal and smoked glass bottles crowned with weighted brushed-gold caps built for your vanity.',
  },
  {
    number: '04.',
    title: 'Complimentary Dispatch',
    description:
      'Insured pan-India delivery with protective luxury gift boxing, complimentary on all orders of ₹1,200 and above.',
  },
];

const testimonials = [
  {
    quote:
      'Oud Royale stayed rich and warm through an entire evening wedding in Jaipur. Three guests asked what fragrance I was wearing before dinner.',
    name: 'Aarav Mehta',
    role: 'Architect · Mumbai',
    product: 'Oud Royale',
  },
  {
    quote:
      'Velvet Rose feels effortless and refined—never overly sweet. The soft musk dry-down lasts from morning meetings straight into dinner.',
    name: 'Nandini Kapoor',
    role: 'Creative Director · New Delhi',
    product: 'Velvet Rose',
  },
  {
    quote:
      'Aqua Fresh is my daily staple in Bengaluru. Crisp citrus at first mist and a clean mineral finish that feels tailored even in summer humidity.',
    name: 'Rohan Deshmukh',
    role: 'Product Lead · Bengaluru',
    product: 'Aqua Fresh',
  },
];

export default function Home() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  function handleNewsletterSubmit(event) {
    event.preventDefault();
    const trimmed = newsletterEmail.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmed) {
      setNewsletterError('Please enter your email address.');
      setNewsletterSuccess(false);
      return;
    }

    if (!emailPattern.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      setNewsletterSuccess(false);
      return;
    }

    setNewsletterError('');
    setNewsletterSuccess(true);
    setNewsletterEmail('');
  }

  return (
    <div className="home">
      {/* 1. Hero Section */}
      <section className="hero">
        <img
          src="/src/assets/images/hero_aromalux_scent_1795552551052.jpg"
          alt="AromaLux signature black and gold perfume bottle on dark marble"
          className="hero__bg-image"
          referrerPolicy="no-referrer"
        />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="container hero__content">
          <div className="hero__text-box">
            <span className="section-kicker section-kicker--light">
              Haute Parfumerie · Signature Edition
            </span>
            <h1 className="hero__title display-heading">
              Discover Your Signature Scent
            </h1>
            <p className="hero__subtitle">
              Timeless luxury fragrances composed from aged oud, velvety Damask
              rose, and crisp coastal citrus—crafted to leave an unforgettable
              impression.
            </p>
            <div className="hero__cta-row">
              <Link to="/shop" className="btn btn-gold hero__primary-cta">
                Shop Now
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/about" className="btn btn-outline-light">
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Perfumes Section */}
      <section className="home-section">
        <div className="container">
          <div className="home-section__header">
            <div>
              <span className="section-kicker">The Signature Trio</span>
              <h2 className="section-title">Featured Perfumes</h2>
              <p className="section-subtitle">
                Three distinct olfactory compositions crafted for evening depth,
                floral poise, and effortless daytime freshness.
              </p>
            </div>
            <Link to="/shop" className="btn btn-outline">
              View All Fragrances
            </Link>
          </div>

          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Why Choose AromaLux Section */}
      <section className="why-section">
        <div className="container">
          <div className="why-section__header">
            <span className="section-kicker section-kicker--light">
              The AromaLux Standard
            </span>
            <h2 className="section-title why-section__title">
              Why Choose AromaLux
            </h2>
            <p className="why-section__subtitle">
              Every bottle balances high-concentration perfumery with sculptural
              craftsmanship and transparent pricing.
            </p>
          </div>

          <div className="why-grid">
            {pillars.map((pillar) => (
              <div key={pillar.number} className="why-card">
                <span className="why-card__number">{pillar.number}</span>
                <h3 className="why-card__title">{pillar.title}</h3>
                <p className="why-card__desc">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Customer Testimonials */}
      <section className="home-section">
        <div className="container">
          <div className="home-section__header home-section__header--centered">
            <span className="section-kicker">Client Impressions</span>
            <h2 className="section-title">Worn &amp; Remembered</h2>
            <p className="section-subtitle">
              Real experiences from patrons wearing Oud Royale, Velvet Rose, and
              Aqua Fresh across India.
            </p>
          </div>

          <div className="testimonials-grid">
            {testimonials.map((item) => (
              <blockquote key={item.name} className="testimonial-card">
                <p className="testimonial-card__quote">“{item.quote}”</p>
                <footer className="testimonial-card__footer">
                  <strong className="testimonial-card__name">{item.name}</strong>
                  <span className="testimonial-card__meta">
                    {item.role} · {item.product}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Newsletter Subscription */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-box">
            <div className="newsletter-box__copy">
              <span className="section-kicker">Private Atelier Dispatch</span>
              <h2 className="newsletter-box__title display-heading">
                Join the AromaLux List
              </h2>
              <p className="newsletter-box__desc">
                Receive notes on seasonal small-batch macerations, gifting
                editions, and private scent consultations.
              </p>
            </div>

            <form
              className="newsletter-form"
              onSubmit={handleNewsletterSubmit}
              noValidate
            >
              <div className="newsletter-form__row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError('');
                  }}
                  placeholder="Enter your email address"
                  className="newsletter-form__input"
                  aria-invalid={Boolean(newsletterError)}
                />
                <button type="submit" className="btn btn-gold">
                  Subscribe
                </button>
              </div>
              {newsletterError && (
                <p className="newsletter-form__error" role="alert">
                  {newsletterError}
                </p>
              )}
              {newsletterSuccess && (
                <p className="newsletter-form__success" role="status">
                  Thank you for subscribing to the AromaLux private dispatch.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
