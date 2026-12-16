import React from "react";
import HeroBanner from "./components/HeroBanner";
import CategorySection from "./components/CategorySection";
import FeaturedProduct from "./components/FeaturedProduct";
import BottomBanner from "./components/BottomBanner";
import FooterSection from "./components/FooterSection";

const Homepage = () => {
  return (
    <div>
      <section id="home">
        <HeroBanner />
      </section>

      <section id="categories">
        <CategorySection />
      </section>

      <section id="featured-products">
        <FeaturedProduct />
      </section>

      <section id="offers">
        <BottomBanner />
      </section>

      <section id="footer">
        <FooterSection />
      </section>
    </div>
  );
};

export default Homepage;