import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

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
         <Route path="/account" element={<AccountLogin/>} />  
         <Route path="/cart" element={<Cart/>} />  

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;