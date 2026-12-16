import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { WishlistProvider } from "./customerlayout/components/WishlistContext.jsx";


createRoot(document.getElementById("root")).render(
  <StrictMode>
    <WishlistProvider>
        <App />
    </WishlistProvider>
  </StrictMode>,
);
