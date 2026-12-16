import React from "react";
import "./Loader.css";

// Update this path to where your logo lives in your project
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
        {/* soft pulsing glow */}
        <span className="rkn-loader__glow" />

        {/* rotating gradient ring */}
        <span className="rkn-loader__ring rkn-loader__ring--outer" />

        {/* counter-rotating dashed ring */}
        <span className="rkn-loader__ring rkn-loader__ring--dashed" />

        {/* circle holding the logo */}
        <div className="rkn-loader__circle">
          <img className="rkn-loader__logo" src={logo} alt="RKN Odisha" draggable="false" />
          <span className="rkn-loader__shine" />
        </div>
      </div>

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