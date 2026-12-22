import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Category3D.css";
import FlightScene from "./FlightScene";
import useAvailableCategories from "../hooks/useAvailableCategories";

const categoryOptions = [
  { name: "Sensors", code: "SEN", detail: "Industrial sensing solutions", icon: "◉" },
  { name: "Pneumatics", code: "PNE", detail: "Pneumatic components & systems", icon: "◈" },
  { name: "Linear Motion", code: "LIN", detail: "Precision linear motion products", icon: "↗" },
  { name: "Actuators", code: "ACT", detail: "Industrial actuator solutions", icon: "⚙" },
  { name: "Lubrication Systems", code: "LUB", detail: "Automatic lubrication solutions", icon: "◌" },
  { name: "Bearings", code: "BRG", detail: "Industrial bearings & accessories", icon: "◎" },
  { name: "Motors", code: "MOT", detail: "Industrial motors & drive solutions", icon: "⚙" },
];

export default function Category3D() {
  const navigate = useNavigate();
  const availableCategories = useAvailableCategories();

  const categories = categoryOptions.filter((item) =>
    availableCategories.some(
      (name) => name.toLowerCase() === item.name.toLowerCase()
    )
  );
  const [selected, setSelected] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isFlying, setIsFlying] = useState(false);

  const selectedCategory = categories.find((item) => item.name === selected);

  const handleSearch = () => {
    if (!selected || isFlying) return;

    setDropdownOpen(false);
    setIsFlying(true);

    window.setTimeout(() => {
      document.documentElement.classList.add("products-landing");
      navigate(`/products?category=${encodeURIComponent(selected)}`);
      window.setTimeout(() => {
        document.documentElement.classList.remove("products-landing");
      }, 900);
    }, 3000);
  };

  return (
    <section className={`id-flight-section ${isFlying ? "flight-started" : ""}`}>
      <div className="id-flight-heading">
        <span className="id-flight-eyebrow">
          <span className="eyebrow-line" />
          INDUSTRIAL DOCTOR · PRODUCT DISCOVERY
          <span className="eyebrow-line" />
        </span>

        <h2>
          WHERE DO YOU <strong>WANT TO GO?</strong>
        </h2>

        <p>Choose your industrial destination. We'll take you there.</p>
      </div>

      <div className="id-flight-card">
        <div className="flight-card-top">
          <div>
            <span className="flight-mini-label">YOUR NEXT DESTINATION</span>
            <h3>Explore Our Products</h3>
          </div>
          <div className="flight-status">
            <span className="status-dot" />
            READY FOR DEPARTURE
          </div>
        </div>

        <div className="flight-fields">
          <div className="flight-field from-field">
            <span className="field-label">FROM</span>
            <div className="field-main">
              <span className="field-icon">⌂</span>
              <div>
                <strong>INDUSTRIAL DOCTOR</strong>
                <small>Your industrial product hub</small>
              </div>
            </div>
            <span className="field-code">SOURCE · ID</span>
          </div>

          <div className="flight-connector">
            <span className="connector-line" />
            <span className="connector-plane">✈</span>
            <span className="connector-line" />
          </div>

          <div className={`flight-field to-field ${dropdownOpen ? "dropdown-active" : ""}`}>
            <span className="field-label">TO · YOUR DESTINATION</span>

            <button
              type="button"
              className="destination-trigger"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-expanded={dropdownOpen}
            >
              <span className="field-icon">◎</span>
              <span className="destination-text">
                <strong>{selected || "Select a category"}</strong>
                <small>{selectedCategory?.detail || "Choose where you want to explore"}</small>
              </span>
              <span className={`dropdown-arrow ${dropdownOpen ? "arrow-up" : ""}`}>⌄</span>
            </button>

            <div className={`destination-menu ${dropdownOpen ? "menu-visible" : ""}`}>
              {categories.map((category, index) => (
                <button
                  type="button"
                  key={category.code}
                  className={`destination-option ${selected === category.name ? "option-selected" : ""}`}
                  style={{ transitionDelay: dropdownOpen ? `${index * 45}ms` : "0ms" }}
                  onClick={() => {
                    setSelected(category.name);
                    setDropdownOpen(false);
                  }}
                >
                  <span className="option-icon">{category.icon}</span>
                  <span className="option-copy">
                    <strong>{category.name}</strong>
                    <small>{category.detail}</small>
                  </span>
                  <span className="option-code">{category.code}</span>
                </button>
              ))}
            </div>

            <span className="field-code">DESTINATION · {selectedCategory?.code || "---"}</span>
          </div>
        </div>

        <div className="flight-bottom">
          <div className="flight-selection">
            <span>SELECTED DESTINATION</span>
            <strong>{selected || "AWAITING SELECTION"}</strong>
          </div>

          <button
            type="button"
            className="flight-search-button"
            onClick={handleSearch}
            disabled={!selected || isFlying}
          >
            <span>{isFlying ? "TAKING OFF..." : "SEARCH PRODUCTS"}</span>
            <span className="search-arrow">→</span>
          </button>
        </div>

        <div className="flight-popular">
          <span className="popular-label">POPULAR DESTINATIONS</span>
          <div className="popular-chips">
            {categories.map((category) => (
              <button
                type="button"
                key={category.code}
                className={selected === category.name ? "chip-active" : ""}
                onClick={() => {
                  setSelected(category.name);
                  setDropdownOpen(false);
                }}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flight-bottom-note">
        <span>✦ ENGINEERED FOR INDUSTRY</span>
        <span>INDUSTRIAL DOCTOR</span>
      </div>

      {isFlying && (
        <div className="flight-side-showcase" aria-hidden="true">
          <div className="flight-side-brand">
            <span className="side-brand-mark">ID</span>
            <span className="side-brand-name">INDUSTRIAL<br />DOCTOR</span>
            <small>ENGINEERED FOR INDUSTRY</small>
          </div>
          <div className="flight-side-product">
            <span className="side-product-label">YOUR DESTINATION</span>
            <span className="side-product-icon">{selectedCategory?.icon || "◎"}</span>
            <strong>{selectedCategory?.name || "Products"}</strong>
            <small>{selectedCategory?.detail || "Industrial solutions"}</small>
          </div>
        </div>
      )}

      {isFlying && (
        <>
          <div className="flight-airport-status" aria-live="polite">
            <span className="airport-status-dot" />
            <strong>PREPARING YOUR INDUSTRIAL JOURNEY</strong>
            <small>YOUR DESTINATION IS READY FOR TAKEOFF</small>
            <div className="airport-loading-track">
              <span />
            </div>
          </div>

          <div className="flight-motion-trails" aria-hidden="true">
            <i className="motion-trail-white" />
            <i className="motion-trail-red" />
            <i className="motion-trail-soft" />
          </div>
        </>
      )}

      <FlightScene active={isFlying} />

    </section>
  );
}
