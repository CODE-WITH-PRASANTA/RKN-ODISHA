
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Topbar from "./Components/Topbar/Topbar.jsx";
import Navbar from "./Components/Navbar/Navbar.jsx";
import Footer from "./Components/Footer/Footer.jsx";

import Home from "./Pages/Home/Home.jsx";
import Startegy from "./Components/Startegy/Startegy.jsx";
import Article from "./Pages/Article/Article.jsx";
import AccountLogin from "./Components/AccountLogin/AccountLogin.jsx";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Topbar />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/startegy" element={<Startegy />} />

        {/* All Category Pages */}
        <Route path="/article/:category" element={<Article />} />

        <Route path="/account" element={<AccountLogin />} />

      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
