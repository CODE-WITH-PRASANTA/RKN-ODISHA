
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Topbar from "./Components/Topbar/Topbar.jsx";
import Navbar from "./Components/Navbar/Navbar.jsx";
import Footer from "./Components/Footer/Footer.jsx";

import Home from "./Pages/Home/Home.jsx";

import "./App.css";
import Startegy from "./Components/Startegy/Startegy.jsx";
import Article from "./Pages/Article/Article.jsx";

function App() {
  return (
    <BrowserRouter>
      <Topbar />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/startegy" element={<Startegy/>} />
        <Route path="/article" element={<Article/>} />
      
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
