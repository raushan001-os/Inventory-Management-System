import React from 'react';
import {
  AlertTriangleIcon,
  BoxIcon,
  CloseIcon,
  DashboardIcon,
  PlusIcon,
} from './Icons';

const Sidebar = ({
  activeView,
  onSelectView,
  onOpenAddModal,
  lowStockCount = 0,
  isOpen,
  onClose,
}) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <DashboardIcon size={19} />,
    },
    {
      id: 'products',
      label: 'All Products',
      icon: <BoxIcon size={19} />,
    },
    {
      id: 'low-stock',
      label: 'Low Stock Alerts',
      icon: <AlertTriangleIcon size={19} />,
      badge: lowStockCount > 0 ? lowStockCount : null,
    },
  ];

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Main navigation">
        <div className="sidebar__header">
          <div className="sidebar__brand" onClick={() => handleNavClick('dashboard')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleNavClick('dashboard')}>
            <div className="sidebar__logo">
              <BoxIcon size={22} />
            </div>
            <div>
              <span className="sidebar__title">StockPulse</span>
              <span className="sidebar__subtitle">Inventory Suite</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <nav className="sidebar__nav">
          <p className="sidebar__section-label">Menu</p>
          <ul className="sidebar__list">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`sidebar__link ${activeView === item.id ? 'sidebar__link--active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <span className="sidebar__link-icon">{item.icon}</span>
                  <span className="sidebar__link-text">{item.label}</span>
                  {item.badge !== null && item.badge !== undefined && (
                    <span className="sidebar__badge">{item.badge}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div className="sidebar__action-box">
            <p className="sidebar__section-label">Quick Action</p>
            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => {
                onClose();
                onOpenAddModal();
              }}
            >
              <PlusIcon size={18} />
              <span>Add New Product</span>
            </button>
          </div>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__status-card">
            <span className="status-dot" />
            <div>
              <p className="sidebar__status-title">MongoDB Synced</p>
              <p className="sidebar__status-desc">Live stock calculations</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
