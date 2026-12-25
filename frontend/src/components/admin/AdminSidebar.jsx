
import { LogOut, X } from "lucide-react";
import { adminNavigation } from "./adminNavigation";

export default function AdminSidebar({
  active,
  onSelect,
  open = false,
  onClose,
  onLogout,
}) {
  return (
    <>
      {/* Mobile sidebar overlay */}
      <button
        type="button"
        className={`admin-sidebar-scrim ${
          open ? "is-visible" : ""
        }`}
        aria-label="Close admin navigation"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
      />

      {/* Main sidebar */}
      <aside
        className={`admin-sidebar ${
          open ? "is-open" : ""
        }`}
        aria-label="Admin navigation"
      >
        {/* Mobile close button */}
        <button
          className="admin-sidebar-close"
          type="button"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={20} />
        </button>

        {/* Sidebar heading */}
        <div className="admin-sidebar-nav-label">
          ADMIN WORKSPACE
        </div>

        {/* Navigation items */}
        <nav className="admin-nav">
          {adminNavigation.map(
            ({ label, path, icon: Icon }) => (
              <button
                key={path}
                type="button"
                className={`admin-nav-item ${
                  active === label ? "active" : ""
                }`}
                onClick={() => onSelect(path)}
                aria-current={
                  active === label ? "page" : undefined
                }
              >
                <Icon
                  size={22}
                  strokeWidth={2}
                />

                <span>{label}</span>
              </button>
            )
          )}
        </nav>

        {/* Logout */}
        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-nav-item admin-logout"
            onClick={onLogout}
          >
            <LogOut
              size={22}
              strokeWidth={2}
            />

            <span>Logout</span>
          </button>
        </div>

        {/* Generated trophy background illustration */}
        <div
          className="admin-sidebar-trophy"
          aria-hidden="true"
        >
          <img
            src="/images/sidebar-purple-trophy.png"
            alt=""
            draggable="false"
          />
        </div>

      </aside>
    </>
  );
}
