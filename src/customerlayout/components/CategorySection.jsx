import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faCartShopping,
  faDiceThree,
  faDumbbell,
  faFaceSmile,
  faGem,
  faHeadphones,
  faHouse,
  faShirt,
  faSocks,
} from "@fortawesome/free-solid-svg-icons";

import { useNavigate } from "react-router-dom";
import "./CategorySection.css";

const categoryStyles = {
  electronics: {
    icon: faHeadphones,
    bgColor: "#E8F0FF",
    iconColor: "#2563EB",
  },
  fashion: {
    icon: faShirt,
    bgColor: "#FCE8EF",
    iconColor: "#DB2777",
  },
  "home-living": {
    icon: faHouse,
    bgColor: "#E6F7EE",
    iconColor: "#16A34A",
  },
  beauty: {
    icon: faFaceSmile,
    bgColor: "#FFF0E5",
    iconColor: "#EA580C",
  },
  sports: {
    icon: faDumbbell,
    bgColor: "#F0EAFE",
    iconColor: "#7C3AED",
  },
  accessories: {
    icon: faGem,
    bgColor: "#FFF6D9",
    iconColor: "#CA8A04",
  },
  footwear: {
    icon: faSocks,
    bgColor: "#FFEDD5",
    iconColor: "#EA580C",
  },
  books: {
    icon: faBookOpen,
    bgColor: "#CFFAFE",
    iconColor: "#0891B2",
  },
  grocery: {
    icon: faCartShopping,
    bgColor: "#DCFCE7",
    iconColor: "#31A531",
  },
  toys: {
    icon: faDiceThree,
    bgColor: "#F3E8FF",
    iconColor: "#9333EA",
  },
};

const defaultStyle = {
  icon: faBookOpen,
  bgColor: "#F3F4F6",
  iconColor: "#374151",
};

const CategorySection = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAll, setShowAll] = useState(false);

  const [isMobile, setIsMobile] = useState(
    window.innerWidth <= 600
  );

  const [isTablet, setIsTablet] = useState(
    window.innerWidth > 600 && window.innerWidth <= 1024
  );

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/v1/catalog/products/?page_size=48"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();

        const products = Array.isArray(data)
          ? data
          : data.results || [];

        const uniqueCategories = Array.from(
          new Map(
            products
              .filter((product) => product.category?.slug)
              .map((product) => [
                product.category.slug,
                {
                  name: product.category.name,
                  slug: product.category.slug,
                },
              ])
          ).values()
        );

        setCategories(uniqueCategories);
      } catch (err) {
        setError("Unable to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      setIsMobile(width <= 600);
      setIsTablet(width > 600 && width <= 1024);

      setShowAll(false);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const visibleCategories = isMobile
    ? showAll
      ? categories
      : categories.slice(0, 4)
    : isTablet
    ? showAll
      ? categories
      : categories.slice(0, 5)
    : categories;

  const handleCategoryClick = (slug) => {
    navigate(`/category/${slug}`);
  };

  return (
    <section className="category-section">
      <div className="category-heading">
        <h3>Shop by Category</h3>

        {(isMobile || isTablet) && categories.length > 0 && (
          <button
            className="show-more-btn"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show Less" : "Show More"}
          </button>
        )}
      </div>

      {loading && (
        <p className="category-message">
          Loading categories...
        </p>
      )}

      {error && (
        <p className="category-message">
          {error}
        </p>
      )}

      {!loading && !error && categories.length === 0 && (
        <p className="category-message">
          No categories available.
        </p>
      )}

      {!loading && !error && categories.length > 0 && (
        <div className="category-container">
          {visibleCategories.map((category) => {
            const style =
              categoryStyles[category.slug] || defaultStyle;

            return (
              <div
                className="category-card"
                key={category.slug}
                onClick={() =>
                  handleCategoryClick(category.slug)
                }
              >
                <div
                  className="category-icon"
                  style={{
                    backgroundColor: style.bgColor,
                    color: style.iconColor,
                  }}
                >
                  <FontAwesomeIcon icon={style.icon} />
                </div>

                <h4>{category.name}</h4>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CategorySection;