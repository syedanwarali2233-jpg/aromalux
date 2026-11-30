import { Link } from 'react-router-dom';
import './About.css';

const philosophyPoints = [
  {
    number: '01.',
    title: 'Ingredient Transparency',
    text: 'Every AromaLux composition begins with traceable botanicals—aged agarwood, hand-picked Damask rose petals, and cold-pressed citrus oils.',
  },
  {
    number: '02.',
    title: 'Slow Maceration',
    text: 'Our blends rest in temperature-controlled dark glass vessels for six weeks before bottling, allowing top, heart, and base notes to harmonize.',
  },
  {
    number: '03.',
    title: 'Designed for Indian Climates',
    text: 'Crafted at Extrait and rich Eau de Parfum strengths so each fragrance projects cleanly and endures through warm afternoons and festive evenings.',
  },
];

export default function About() {
  return (
    <div className="about-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            Our Maison
          </span>
          <h1 className="page-banner__title">The Story of AromaLux</h1>
          <p className="page-banner__subtitle">
            Founded on the belief that true luxury perfumery should be intimate,
            unhurried, and unmistakably memorable.
          </p>
        </div>
      </section>

      <section className="about-story">
        <div className="container about-story__grid">
          <div className="about-story__media">
            <img
              src="/src/assets/images/about_atelier_craft_1795552553253.jpg"
              alt="AromaLux perfumer atelier workbench with raw oud wood, rose buds, and apothecary glass bottles"
              className="about-story__image"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="about-story__content">
            <span className="section-kicker">Brand Heritage</span>
            <h2 className="section-title">Crafted Without Compromise</h2>
            <p className="about-story__paragraph">
              AromaLux was born from a simple observation: discerning fragrance
              lovers deserve heirloom-quality perfumes without inflated retail
              markups. Instead of releasing dozens of fleeting seasonal sprays,
              our perfumers dedicate their craft to perfecting three timeless
              signatures.
            </p>
            <p className="about-story__paragraph">
              Whether it is the smoky majesty of Oud Royale, the luminous
              romance of Velvet Rose, or the crisp clarity of Aqua Fresh, every
              100 ml flacon is bottled in small batches and finished with
              precision metalwork.
            </p>
            <div className="about-story__cta">
              <Link to="/shop" className="btn btn-dark">
                Explore the Collection
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Contact Our Atelier
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-philosophy">
        <div className="container">
          <div className="about-philosophy__header">
            <span className="section-kicker section-kicker--light">
              Fragrance Philosophy
            </span>
            <h2 className="section-title about-philosophy__title">
              How Every Bottle Comes to Life
            </h2>
          </div>

          <div className="about-philosophy__grid">
            {philosophyPoints.map((point) => (
              <div key={point.number} className="about-philosophy__card">
                <span className="about-philosophy__num">{point.number}</span>
                <h3 className="about-philosophy__card-title">{point.title}</h3>
                <p className="about-philosophy__card-text">{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="about-promise">
        <div className="container about-promise__box">
          <div>
            <span className="section-kicker">Why Choose AromaLux</span>
            <h2 className="section-title">Three Signatures, Zero Shortcuts</h2>
            <p className="about-promise__text">
              Every fragrance is dermatologically tested, IFRA compliant, and
              housed in heavy recyclable glass. From first mist to final
              dry-down, AromaLux delivers quiet confidence in every drop.
            </p>
          </div>
          <Link to="/shop" className="btn btn-gold">
            Shop Signature Trio
          </Link>
        </div>
      </section>
    </div>
  );
}
