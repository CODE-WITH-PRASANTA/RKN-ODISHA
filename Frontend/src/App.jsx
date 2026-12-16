import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Topbar from "./Components/Topbar/Topbar.jsx";
import Navbar from "./Components/Navbar/Navbar.jsx";
import Footer from "./Components/Footer/Footer.jsx";

import Home from "./Pages/Home/Home.jsx";
import Startegy from "./Components/Startegy/Startegy.jsx";
import Article from "./Pages/Article/Article.jsx";

import "./App.css";
import AccountLogin from "./Components/AccountLogin/AccountLogin.jsx";
import AccountSignup from "./Components/AccountSignup/AccountSignup.jsx";
import Profile from "./Components/Profile/Profile.jsx";
import Products from "./Components/Products/Products.jsx";
import ProductDetail from "./Components/ProductDetail/ProductDetail.jsx";
import Wishlist from "./Components/Wishlist/Wishlist.jsx";
import Cart from "./Components/Cart/Cart.jsx";
import OrderDetail from "./Components/OrderDetail/OrderDetail.jsx";

function App() {
  return (
    <BrowserRouter>
      <Topbar />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/startegy" element={<Startegy />} />

       

        {/* Article & Section Pages */}
        <Route path="/article" element={<Article />} />
        <Route path="/article/:category" element={<Article />} />

         <Route path="/products" element={<Products/>} />
         <Route path="/product/:slug" element={<ProductDetail/>} />
         <Route path="/wishlist" element={<Wishlist/>} />
         <Route path="/cart" element={<Cart/>} />
         <Route path="/login" element={<AccountLogin/>} />
         <Route path="/signup" element={<AccountSignup/>} />
         <Route path="/profile" element={<Profile/>} />
         <Route path="/order/:id" element={<OrderDetail/>} />
         <Route path="/account" element={<Navigate to="/login" replace />} />

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;