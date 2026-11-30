import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import './Contact.css';

const initialContactState = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

export default function Contact() {
  const [formData, setFormData] = useState(initialContactState);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^\d{10}$/.test(formData.phone.replace(/\s+/g, ''))) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!formData.subject.trim()) {
      nextErrors.subject = 'Please enter a subject.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message (at least 10 characters).';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true);
      setFormData(initialContactState);
    }
  }

  return (
    <div className="contact-page">
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker section-kicker--light">
            Client Concierge
          </span>
          <h1 className="page-banner__title">Contact Us</h1>
          <p className="page-banner__subtitle">
            Questions about fragrance notes, gifting, or your order? Our team
            would love to hear from you.
          </p>
        </div>
      </section>

      <section className="contact-content">
        <div className="container contact-grid">
          <div className="contact-info">
            <span className="section-kicker">AromaLux Atelier</span>
            <h2 className="section-title">We Are Here to Assist</h2>
            <p className="contact-info__desc">
              Reach out for personalised scent recommendations, corporate
              gifting enquiries, or assistance with an existing order.
            </p>

            <div className="contact-details">
              <div className="contact-detail-item">
                <Mail size={18} className="contact-detail-icon" aria-hidden="true" />
                <div>
                  <h3>Email Concierge</h3>
                  <p>concierge@aromalux.in</p>
                </div>
              </div>

              <div className="contact-detail-item">
                <Phone size={18} className="contact-detail-icon" aria-hidden="true" />
                <div>
                  <h3>Telephone</h3>
                  <p className="tabular-price">+91 22 4890 3100</p>
                </div>
              </div>

              <div className="contact-detail-item">
                <MapPin size={18} className="contact-detail-icon" aria-hidden="true" />
                <div>
                  <h3>Flagship Studio</h3>
                  <p>14 Kala Ghoda Heritage Lane, Fort, Mumbai 400001</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form-wrap">
            {submitted && (
              <div className="contact-success" role="status">
                <CheckCircle2 size={20} aria-hidden="true" />
                <span>
                  Thank you for writing to AromaLux. Your message has been
                  received and our concierge will reply shortly.
                </span>
              </div>
            )}

            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-form__row">
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className={`form-input ${errors.name ? 'form-input--error' : ''}`}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && (
                    <span className="form-error">{errors.name}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-email" className="form-label">
                    Email <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <span className="form-error">{errors.email}</span>
                  )}
                </div>
              </div>

              <div className="contact-form__row">
                <div className="form-field">
                  <label htmlFor="contact-phone" className="form-label">
                    Phone <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit phone number"
                    className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && (
                    <span className="form-error">{errors.phone}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="contact-subject" className="form-label">
                    Subject <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    className={`form-input ${errors.subject ? 'form-input--error' : ''}`}
                    aria-invalid={Boolean(errors.subject)}
                  />
                  {errors.subject && (
                    <span className="form-error">{errors.subject}</span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="contact-message" className="form-label">
                  Message <span className="form-required">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  className={`form-textarea ${errors.message ? 'form-input--error' : ''}`}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && (
                  <span className="form-error">{errors.message}</span>
                )}
              </div>

              <button type="submit" className="btn btn-gold contact-submit-btn">
                Submit Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
