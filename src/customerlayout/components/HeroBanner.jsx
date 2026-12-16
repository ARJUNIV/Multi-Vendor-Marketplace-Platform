import React, { useEffect, useState } from "react";
import "./HeroBanner.css";
import { ArrowBigLeft, ChevronLeft, ChevronRight } from "lucide-react";
const slides = [
  {
    title: "Discover Something New",
    description: "Explore thousands of products from your favourite brands.",
    button: "Shop Now",
    image: "./heroimage/heroimg1.webp",
  },
  {
    title: "Big Deals, Bigger Savings",
    description: "Find amazing products at prices you'll love.",
    button: "Explore Deals",
    image: "./heroimage/heroimg2.webp",
  },
  {
    title: "Everything You Need",
    description: "Shop smarter with MarketHub.",
    button: "Explore Now",
    image: "./heroimage/heroimg3.webp",
  },
];

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const handleTouchStart = (e) => {
    setTouchStart(e.touches[0].clientX);
  };
  const handleTouchEnd = (e) => {
    const touchEnd = e.changedTouches[0].clientX;
    if (touchStart - touchEnd > 50) {
      nextSlide();
    }
    if (touchEnd - touchStart > 50) {
      prevSlide();
    }
  };
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  useEffect(() => {
    const intervel = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(intervel);
  }, []);
  return (
    <section
      className="carousel"
      style={{
        backgroundImage: `url(${slides[currentSlide].image})`,
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="carousel-content">
        <div className="carousel-text">
          <h1 className="main-heading">MarketHub</h1>
          <h1>{slides[currentSlide].title}</h1>
          <p>{slides[currentSlide].description}</p>
          <button>{slides[currentSlide].button}</button>
        </div>
      </div>
      <button className="carousel-arrow left" onClick={prevSlide}>
        <ChevronLeft size={24} />
      </button>

      <button className="carousel-arrow right" onClick={nextSlide}>
        <ChevronRight size={24} />
      </button>
    </section>
  );
};

export default HeroBanner;
