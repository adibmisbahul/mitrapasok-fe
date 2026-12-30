import Icon from "./icon";
import { BRAND, MENU_GROUPS, SIDEBAR_CTA } from "../data/dashboard_data";

export default function Sidebar({
  activeMenu,
  isCollapsed,
  isMobileOpen,
  showLabels,
  onSelectMenu,
}) {
  const sidebarClass = [
    "mp-sidebar",
    isCollapsed ? "mp-sidebar--collapsed" : "",
    isMobileOpen ? "mp-sidebar--mobile-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const showCollapsedTooltip = isCollapsed && !isMobileOpen;

  return (
    <aside className={sidebarClass}>
      <div className="mp-brand">
        <div className="mp-brand__icon">
          <Icon name="sparkles" size={18} />
        </div>
        {showLabels && (
          <div className="mp-brand__text">
            <p className="mp-brand__name">{BRAND.name}</p>
            <p className="mp-brand__tagline">{BRAND.tagline}</p>
          </div>
        )}
      </div>

      <nav className="mp-nav" aria-label="Navigasi utama">
        {MENU_GROUPS.map((group) => (
          <div key={group.id}>
            {showLabels && <p className="mp-nav__group-label">{group.label}</p>}
            <ul className="mp-nav__list">
              {group.items.map((item) => {
                const isActive = activeMenu === item.id;
                const itemClass = [
                  "mp-nav__item",
                  isActive ? "mp-nav__item--active" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectMenu(item.id)}
                      title={showCollapsedTooltip ? item.label : undefined}
                      aria-label={showCollapsedTooltip ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={itemClass}
                    >
                      <Icon name={item.icon} size={17} />
                      {showLabels && (
                        <span className="mp-nav__label">{item.label}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {showLabels && (
        <div className="mp-sidebar__cta-wrap">
          <div className="mp-sidebar__cta">
            <p className="mp-sidebar__cta-title">{SIDEBAR_CTA.title}</p>
            <p className="mp-sidebar__cta-desc">{SIDEBAR_CTA.desc}</p>
            <button
              type="button"
              onClick={() => onSelectMenu(SIDEBAR_CTA.targetMenu)}
              className="mp-sidebar__cta-btn"
            >
              {SIDEBAR_CTA.buttonLabel}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
