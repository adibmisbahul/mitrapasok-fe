import { useState } from "react";
import Icon from "./icon";
import { SEARCH_PLACEHOLDER } from "../data/dashboard_data"
import { useNavigate } from "react-router-dom";

export default function Header({
  isSidebarOpen = true,
  isMobileMenuOpen = false,
  searchQuery = "",
  onSearchChange,
  userProfile,
  notifCount = 0,
  onNotifClick,
  onOpenMobileMenu,
  onToggleSidebar,
  onLogout,
}) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const userName = localStorage.getItem("nama") || userProfile?.name || "Pengguna";
  const userRole = userProfile?.role || "";
  const notifLabel =
    notifCount > 0
      ? `Notifikasi (${notifCount} menunggu tindakan)`
      : "Notifikasi";

  return (
    <header className="mp-header">
      <div className="mp-header__left">
        <button
          type="button"
          className="mp-icon-btn mp-toggle-mobile"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu"
          aria-expanded={isMobileMenuOpen}
        >
          <Icon name="menu" size={19} />
        </button>

        <button
          type="button"
          className="mp-icon-btn mp-toggle-desktop"
          onClick={onToggleSidebar}
          aria-label="Ubah ukuran sidebar"
          aria-expanded={isSidebarOpen}
        >
          <Icon name="panelLeft" size={18} />
        </button>

        <div className="mp-search">
          <span className="mp-search__icon" aria-hidden="true">
            <Icon name="search" size={15} />
          </span>
          <input
            type="search"
            className="mp-search__input"
            placeholder={SEARCH_PLACEHOLDER}
            aria-label={SEARCH_PLACEHOLDER}
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>
      </div>

      <div className="mp-header__right">
        <button className="mp-btn-add-staf" onClick={() => navigate("/register")}>add staff</button>
        <button
          type="button"
          className="mp-icon-btn"
          aria-label={notifLabel}
          onClick={onNotifClick}
        >
          <Icon name="bell" size={18} />
          {notifCount > 0 && (
            <span className="mp-notif-dot" aria-hidden="true" />
          )}
        </button>

        <div className="mp-user-menu">
          <button
            type="button"
            className="mp-profile"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
          >
            <span className="mp-profile__avatar" aria-hidden="true">
              <Icon name="user" size={15} />
            </span>
            <span className="mp-profile__info">
              <span className="mp-profile__name">{userName}</span>
              {userRole && <span className="mp-profile__role">{userRole}</span>}
            </span>
          </button>

          {menuOpen && (
            <div className="mp-dropdown">
              <button type="button" className="mp-dropdown__item" onClick={onLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}