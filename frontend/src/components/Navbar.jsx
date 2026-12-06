import React, { useState, useRef, useEffect } from 'react';
import { MenuIcon, PlusIcon, RefreshIcon, UserIcon } from './Icons';

const VIEW_TITLES = {
  dashboard: {
    title: 'Inventory Dashboard',
    subtitle: 'Overview of stock levels, valuation, and recent activity',
  },
  products: {
    title: 'Product Catalog',
    subtitle: 'Manage, search, and filter all products in your inventory',
  },
  'low-stock': {
    title: 'Low Stock Alerts',
    subtitle: 'Products that need restocking soon to avoid stockouts',
  },
};

const Navbar = ({ activeView, onToggleSidebar, onOpenAddModal, onRefresh, isRefreshing }) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const currentMeta = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={22} />
        </button>
        <div>
          <h1 className="navbar__title">{currentMeta.title}</h1>
          <p className="navbar__subtitle">{currentMeta.subtitle}</p>
        </div>
      </div>

      <div className="navbar__right">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh inventory data"
        >
          <span className={isRefreshing ? 'spin' : ''}>
            <RefreshIcon size={16} />
          </span>
          <span className="hide-mobile">Refresh</span>
        </button>

        <button type="button" className="btn btn--primary btn--sm" onClick={onOpenAddModal}>
          <PlusIcon size={16} />
          <span>Add Product</span>
        </button>

        <div className="profile-menu" ref={profileRef}>
          <button
            type="button"
            className="profile-btn"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-label="Admin profile"
            aria-expanded={profileOpen}
          >
            <span className="profile-btn__avatar">
              <UserIcon size={18} />
            </span>
            <span className="profile-btn__info hide-mobile">
              <span className="profile-btn__name">Admin User</span>
              <span className="profile-btn__role">Store Manager</span>
            </span>
          </button>

          {profileOpen && (
            <div className="profile-dropdown" role="menu">
              <div className="profile-dropdown__header">
                <p className="profile-dropdown__name">Admin User</p>
                <p className="profile-dropdown__email">admin@stockpulse.local</p>
              </div>
              <div className="profile-dropdown__meta">
                <span>Role: Inventory Manager</span>
                <span>Workspace: Main Warehouse</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
