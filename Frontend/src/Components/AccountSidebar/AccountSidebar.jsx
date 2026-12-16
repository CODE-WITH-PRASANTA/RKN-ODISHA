import React from "react";
import { useNavigate } from "react-router-dom";
import { FiLock, FiLogOut, FiMapPin, FiPackage, FiUser } from "react-icons/fi";
import { logoutUser } from "../../utils/shopStore";
import "../Profile/Profile.css";

export const ACCOUNT_TABS = [
  { id: "profile", label: "Saved Profile", icon: FiUser },
  { id: "address", label: "Address", icon: FiMapPin },
  { id: "orders", label: "Orders", icon: FiPackage },
  { id: "password", label: "Reset Password", icon: FiLock },
];

const AccountSidebar = ({ activeTab = "orders", onSelectTab, onLogout }) => {
  const navigate = useNavigate();

  const handleTabClick = (tabId) => {
    if (onSelectTab) {
      onSelectTab(tabId);
      return;
    }
    navigate("/profile", { state: { tab: tabId } });
  };

  const handleLogoutClick = async () => {
    if (onLogout) {
      await onLogout();
      return;
    }
    await logoutUser();
    navigate("/login");
  };

  return (
    <aside className="Profile-sidebar">
      <nav className="Profile-nav" aria-label="Account sections">
        {ACCOUNT_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "is-active" : ""}
              onClick={() => handleTabClick(tab.id)}
            >
              <span className="Profile-navIcon">
                <Icon size={17} />
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          className="Profile-logoutBtn"
          onClick={handleLogoutClick}
        >
          <span className="Profile-navIcon">
            <FiLogOut size={17} />
          </span>
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
};

export default AccountSidebar;
