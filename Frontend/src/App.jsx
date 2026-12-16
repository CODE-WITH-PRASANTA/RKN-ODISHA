import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Loader from "./Components/Loader/Loader.jsx";
import Topbar from "./Components/Topbar/Topbar.jsx";
import Navbar from "./Components/Navbar/Navbar.jsx";
import Footer from "./Components/Footer/Footer.jsx";

import Home from "./Pages/Home/Home.jsx";
import Startegy from "./Components/Startegy/Startegy.jsx";
import Article from "./Pages/Article/Article.jsx";

import "./App.css";
import AccountLogin from "./Components/AccountLogin/AccountLogin.jsx";
import Products from "./Components/Products/Products.jsx";
import Cart from "./Components/Cart/Cart.jsx";
import FloatingIcons from "./Components/FloatingIcons/FloatingIcons.jsx";

const LOADER_DURATION = 1500; // total loader time in ms
const FADE_DURATION = 400;    // fade-out part (matches Loader.css)

function App() {
  const [loading, setLoading] = useState(true);   // loader mounted?
  const [exiting, setExiting] = useState(false);  // fade-out started?

  // Runs only on first load / page refresh (App mounts once, not on route change)
  useEffect(() => {
    const fadeTimer = setTimeout(
      () => setExiting(true),
      LOADER_DURATION - FADE_DURATION
    );
    const hideTimer = setTimeout(() => setLoading(false), LOADER_DURATION);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Lock page scroll while loader is visible
  useEffect(() => {
    document.body.style.overflow = loading ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [loading]);

  return (
    <>
      {loading && <Loader exit={exiting} />}

      <BrowserRouter>
        <Topbar />
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/startegy" element={<Startegy />} />

          {/* Article & Section Pages */}
          <Route path="/article" element={<Article />} />
          <Route path="/article/:category" element={<Article />} />

          <Route path="/products" element={<Products />} />
          <Route path="/account" element={<AccountLogin />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>

        <Footer />
        <FloatingIcons/>
      </BrowserRouter>
    </>
  );
}

export default App;