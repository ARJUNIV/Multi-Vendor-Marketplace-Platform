import React from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import "./FooterSection.css";

import {
  FaInstagram,
  FaFacebook,
  FaYoutube,
  FaLinkedin,
} from "react-icons/fa";

const FooterSection = () => {
  const quickLinks = [
  { name: "Home", href: "/#home" },
  { name: "Shop", href: "/product" },
  { name: "Categories", href: "/#categories" },
  { name: "Featured Products", href: "/#featured-products" },
  { name: "About Us", href: "/about" },
];

  const customerSupport = [
    { name: "My Account", href: "/account" },
    { name: "My Orders", href: "/orders" },
    { name: "Wishlist", href: "/wishlist" },
    { name: "Shipping Information", href: "/shipping" },
    { name: "Return & Refund Policy", href: "/refund-policy" },
    { name: "FAQs", href: "/faq" },
  ];

  const footerLinks = [
    {
      title: "Quick Links",
      links: quickLinks,
    },
    {
      title: "Customer Support",
      links: customerSupport,
    },
  ];

  return (
    <footer className="footer-section">
      <div className="footer-main">
        <div className="footer-brand">
          <h1>
            Market<span>Hub</span>
          </h1>

          <p>
            Your one-stop destination for quality products.
            Discover amazing deals from trusted sellers and enjoy
            a seamless shopping experience.
          </p>

          <div className="footer-socials">
            <a href="#" aria-label="Instagram">
              <FaInstagram />
            </a>

            <a href="#" aria-label="Facebook">
              <FaFacebook />
            </a>

            <a href="#" aria-label="YouTube">
              <FaYoutube />
            </a>

            <a href="#" aria-label="LinkedIn">
              <FaLinkedin />
            </a>
          </div>
        </div>

        <div className="footer-desktop-links">
          {footerLinks.map((group, index) => (
            <div className="footer-columns" key={index}>
              <h3>{group.title}</h3>

              <ul>
                {group.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link to={link.href}>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mobile-links">
          {footerLinks.map((group, index) => (
            <details className="footer-mobile" key={index}>
              <summary>
                <span>{group.title}</span>
                <ChevronDown size={22} />
              </summary>

              <div className="mobile-lists">
                {group.links.map((link, linkIndex) => (
                  <Link to={link.href} key={linkIndex}>
                    {link.name}
                  </Link>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;