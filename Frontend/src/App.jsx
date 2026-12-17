
import React, { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Loader from "./Components/Loader/Loader.jsx";
import Topbar from "./Components/Topbar/Topbar.jsx";
import Navbar from "./Components/Navbar/Navbar.jsx";
import Footer from "./Components/Footer/Footer.jsx";
import FloatingIcons from "./Components/FloatingIcons/FloatingIcons.jsx";

// Pages
import Home from "./Pages/Home/Home.jsx";
import Article from "./Pages/Article/Article.jsx";
import Startegy from "./Components/Startegy/Startegy.jsx";

// Account Components
import AccountLogin from "./Components/AccountLogin/AccountLogin.jsx";
import AccountSignup from "./Components/AccountSignup/AccountSignup.jsx";
import Profile from "./Components/Profile/Profile.jsx";

// Product Components
import Products from "./Components/Products/Products.jsx";
import ProductDetail from "./Components/ProductDetail/ProductDetail.jsx";
import Wishlist from "./Components/Wishlist/Wishlist.jsx";
import Cart from "./Components/Cart/Cart.jsx";
import OrderDetail from "./Components/OrderDetail/OrderDetail.jsx";

// CSS
import "./App.css";
import Gallery from "./Components/Gallery/Gallery.jsx";
import HomeLive from "./Components/HomeLive/HomeLive.jsx";

// Loader Settings
const LOADER_DURATION = 1500;
const FADE_DURATION = 400;

function App() {
  const [loading, setLoading] = useState(true);
  const [exiting, setExiting] = useState(false);

  // Loader runs only on initial page load / refresh
  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setExiting(true);
    }, LOADER_DURATION - FADE_DURATION);

    const hideTimer = setTimeout(() => {
      setLoading(false);
    }, LOADER_DURATION);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Prevent scrolling while loader is visible
  useEffect(() => {
    document.body.style.overflow = loading ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [loading]);

  return (
    <>
      {/* Initial Loader */}
      {loading && <Loader exit={exiting} />}

      <BrowserRouter>
        {/* Header */}
        <Topbar />
        <Navbar />

        {/* Application Routes */}
        <Routes>
          {/* Home */}
          <Route path="/" element={<Home />} />

          {/* Strategy / Category Archive */}
          <Route path="/startegy" element={<Startegy />} />
          <Route path="/startegy/:category" element={<Startegy />} />

          {/* Article Pages */}
          <Route path="/article" element={<Article />} />
          <Route
            path="/article/:category"
            element={<Article />}
          />

          {/* Product Pages */}
          <Route path="/products" element={<Products />} />
          <Route path="/gallery" element={<Gallery/>} />
          <Route path="/live" element={<HomeLive />} />
          <Route
            path="/product/:slug"
            element={<ProductDetail />}
          />

          {/* Wishlist & Cart */}
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />

          {/* Account Pages */}
          <Route path="/login" element={<AccountLogin />} />
          <Route path="/signup" element={<AccountSignup />} />
          <Route path="/profile" element={<Profile />} />

          {/* Order Details */}
          <Route
            path="/order/:id"
            element={<OrderDetail />}
          />

          {/* Dynamic News Detail by Category & News Slug */}
          <Route path="/:category/:slug" element={<Article />} />

          {/* Account Redirect */}
          <Route
            path="/account"
            element={<Navigate to="/login" replace />}
          />

          {/* Fallback */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>

        {/* Footer */}
        <Footer />

        {/* Floating Contact Icons */}
        <FloatingIcons />
      </BrowserRouter>
    </>
  );
}

export default App;