import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Topbar from './Topbar';
import Navbar from './Navbar';
import Home from './Home';
import Footer from './Footer';

const App = () => {
  return (
    <BrowserRouter>
      <Topbar />
        <Navbar />
          <Routes>

             <Route path="/" element={<Home />} />


          </Routes>
        <Footer />
    </BrowserRouter>
  );
};

export default App;