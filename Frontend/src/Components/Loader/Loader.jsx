
import React from "react";
import "./Loader.css";

import logo from "../../assets/logo.png";

const Loader = ({ text = "Loading", exit = false }) => {
  return (
    <div
      className={`rkn-loader ${exit ? "rkn-loader--exit" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={text}
    >
      <div className="rkn-loader__stage">

        {/* Background Glow */}
        <span className="rkn-loader__glow" />

        {/* Outer Rotating Ring */}
        <span className="rkn-loader__ring rkn-loader__ring--outer" />

        {/* Dashed Rotating Ring */}
        <span className="rkn-loader__ring rkn-loader__ring--dashed" />

        {/* Logo Circle */}
        <div className="rkn-loader__circle">
          <img
            className="rkn-loader__logo"
            src={logo}
            alt="RKN Odisha"
            draggable="false"
          />

          <span className="rkn-loader__shine" />
        </div>
      </div>

      {/* Loading Text */}
      <p className="rkn-loader__text">
        {text}

        <span className="rkn-loader__dots">
          <i></i>
          <i></i>
          <i></i>
        </span>
      </p>
    </div>
  );
};

export default Loader;
