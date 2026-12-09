import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../config/api";

interface Offer {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number | string;
  title: string;
  description: string | null;
  tag: string | null;
  terms: string | null;
  min_order_amount: number | string;
}

export default function Offers() {
  const [copied, setCopied] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOffers = async () => {
      try {
        const response = await fetch(`${API_BASE}/offers`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Offers load nahi ho paaye.");
        }

        setOffers(Array.isArray(data.offers) ? data.offers : []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Offers load nahi ho paaye."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOffers();
  }, []);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      window.prompt("Copy your coupon code:", code);
    }
  };

  return (
    <main className="offers-page">
      <style>{`
        .offers-page {
          background: #fff;
          color: #252525;
          min-height: 70vh;
          padding-bottom: 65px;
        }
        .offers-hero {
          background: linear-gradient(120deg, #8f1717, #d32f2f);
          color: white;
          text-align: center;
          padding: 75px 20px;
        }
        .offers-hero .eyebrow {
          display: inline-block;
          border: 1px solid rgba(255,255,255,.5);
          border-radius: 30px;
          padding: 7px 17px;
          font-size: 12px;
          letter-spacing: 2px;
          margin-bottom: 16px;
        }
        .offers-hero h1 {
          font-size: clamp(32px, 5vw, 52px);
          font-weight: 800;
          margin: 0 0 14px;
        }
        .offers-hero p {
          max-width: 650px;
          margin: auto;
          line-height: 1.7;
          color: #fff0f0;
        }
        .offers-container {
          max-width: 1160px;
          margin: 55px auto 0;
          padding: 0 20px;
        }
        .offers-heading {
          text-align: center;
          margin-bottom: 35px;
        }
        .offers-heading h2 {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 10px;
        }
        .offers-heading p {
          color: #777;
          margin: 0;
        }
        .offers-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }
        .offer-card {
          border: 1px solid #eee;
          border-radius: 15px;
          overflow: hidden;
          display: flex;
          background: #fff;
          box-shadow: 0 5px 22px rgba(0,0,0,.055);
          transition: transform .2s, box-shadow .2s;
        }
        .offer-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 28px rgba(0,0,0,.10);
        }
        .offer-discount {
          background: #c62828;
          color: white;
          min-width: 125px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 20px 12px;
          text-align: center;
        }
        .offer-discount strong {
          font-size: 27px;
          line-height: 1.2;
        }
        .offer-discount span {
          font-size: 11px;
          letter-spacing: 1px;
          margin-top: 7px;
        }
        .offer-content {
          padding: 22px;
          flex: 1;
          min-width: 0;
        }
        .offer-tag {
          color: #c62828;
          background: #fff0f0;
          border-radius: 4px;
          padding: 5px 9px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .8px;
        }
        .offer-content h3 {
          font-size: 21px;
          font-weight: 750;
          margin: 13px 0 8px;
        }
        .offer-content p {
          color: #666;
          font-size: 13px;
          line-height: 1.65;
          margin-bottom: 15px;
        }
        .offer-coupon {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          border: 1px dashed #c62828;
          border-radius: 7px;
          padding: 9px 11px;
          background: #fffafa;
        }
        .offer-coupon code {
          color: #a61f1f;
          font-weight: 800;
          font-size: 14px;
          letter-spacing: 1px;
        }
        .offer-coupon button {
          background: #c62828;
          color: white;
          border: 0;
          border-radius: 5px;
          padding: 8px 13px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }
        .offer-coupon button:hover {
          background: #991d1d;
        }
        .offer-terms {
          font-size: 11px !important;
          color: #999 !important;
          margin: 11px 0 0 !important;
        }
        .offers-note {
          text-align: center;
          color: #888;
          font-size: 12px;
          margin-top: 28px;
        }
        .offers-bottom {
          margin-top: 55px;
          padding: 35px 20px;
          text-align: center;
          background: #fff5f5;
          border-radius: 14px;
        }
        .offers-bottom h2 {
          font-size: 25px;
          font-weight: 800;
          margin: 0 0 10px;
        }
        .offers-bottom p {
          color: #666;
          margin-bottom: 20px;
        }
        .offers-shop-link {
          display: inline-block;
          background: #c62828;
          color: white;
          text-decoration: none;
          padding: 12px 25px;
          border-radius: 6px;
          font-weight: 700;
        }
        .offers-shop-link:hover {
          background: #991d1d;
          color: white;
        }
        @media(max-width: 700px) {
          .offers-grid { grid-template-columns: 1fr; }
          .offers-hero { padding: 55px 18px; }
          .offers-container { margin-top: 38px; }
          .offers-heading h2 { font-size: 26px; }
        }
        @media(max-width: 420px) {
          .offer-discount { min-width: 95px; }
          .offer-discount strong { font-size: 22px; }
          .offer-content { padding: 16px; }
          .offer-content h3 { font-size: 18px; }
          .offer-coupon code { font-size: 12px; }
        }
      `}</style>

      <section className="offers-hero">
        <span className="eyebrow">EXCLUSIVE DEALS</span>
        <h1>Special Offers & Coupons</h1>
        <p>
          Discover exciting savings on industrial products.
          Choose your offer, copy the coupon code and enjoy more value
          on your shopping.
        </p>
      </section>

      <section className="offers-container" id="available-offers">
        <div className="offers-heading">
          <h2>Today's Best Offers</h2>
          <p>Explore our special coupon deals.</p>
        </div>

        {loading ? (
          <p className="offers-note">Loading latest offers...</p>
        ) : error ? (
          <p className="offers-note">{error}</p>
        ) : offers.length === 0 ? (
          <p className="offers-note">No active offers available right now.</p>
        ) : (
          <div className="offers-grid">
            {offers.map((offer) => (
              <article className="offer-card" key={offer.id}>
                <div className="offer-discount">
                  <strong>
                    {offer.discount_type === "percentage"
                      ? `${Number(offer.discount_value)}% OFF`
                      : `₹${Number(offer.discount_value).toLocaleString("en-IN")} OFF`}
                  </strong>
                  <span>DISCOUNT</span>
                </div>

                <div className="offer-content">
                  {offer.tag && (
                    <span className="offer-tag">{offer.tag}</span>
                  )}

                  <h3>{offer.title}</h3>
                  <p>{offer.description || ""}</p>

                  <div className="offer-coupon">
                    <code>{offer.code}</code>
                    <button onClick={() => copyCode(offer.code)}>
                      {copied === offer.code ? "COPIED ✓" : "COPY CODE"}
                    </button>
                  </div>

                  {offer.terms && (
                    <p className="offer-terms">{offer.terms}</p>
                  )}

                  {Number(offer.min_order_amount) > 0 && (
                    <p className="offer-terms">
                      Minimum order: ₹{Number(offer.min_order_amount).toLocaleString("en-IN")}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="offers-note">
          Coupon codes are subject to their terms and checkout validation.
        </p>

        <div className="offers-bottom">
          <h2>Looking for Industrial Products?</h2>
          <p>Explore our product collection and find what you need.</p>
          <Link to="/products" className="offers-shop-link">
            Explore Products →
          </Link>
        </div>
      </section>
    </main>
  );
}
