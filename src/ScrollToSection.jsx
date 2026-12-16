import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToSection = () => {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      if (location.pathname !== "/") {
        window.scrollTo(0, 0);
      }
      return;
    }

    const sectionId = location.hash.substring(1);

    let attempts = 0;

    const scrollToSection = () => {
      const section = document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        return;
      }

      attempts++;

      if (attempts < 20) {
        setTimeout(scrollToSection, 100);
      }
    };

    const timer = setTimeout(scrollToSection, 100);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return null;
};

export default ScrollToSection;