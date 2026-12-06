import React from 'react';
import { AlertTriangleIcon, BoxIcon, DollarIcon, LayersIcon } from './Icons';
import { formatCurrency, formatNumber } from '../utils/formatters';

const StatCards = ({ stats, onViewLowStock, onViewProducts }) => {
  const {
    totalProducts = 0,
    totalStockQuantity = 0,
    lowStockCount = 0,
    outOfStockCount = 0,
    totalInventoryValue = 0,
    lowStockThreshold = 10,
  } = stats || {};

  const cards = [
    {
      id: 'total-products',
      label: 'Total Products',
      value: formatNumber(totalProducts),
      helper: 'Unique SKUs in catalog',
      icon: <BoxIcon size={22} />,
      tone: 'blue',
      onClick: onViewProducts,
    },
    {
      id: 'total-stock',
      label: 'Total Stock Quantity',
      value: formatNumber(totalStockQuantity),
      helper: 'Units across all items',
      icon: <LayersIcon size={22} />,
      tone: 'indigo',
      onClick: onViewProducts,
    },
    {
      id: 'low-stock',
      label: 'Low-Stock Products',
      value: formatNumber(lowStockCount),
      helper:
        outOfStockCount > 0
          ? `${outOfStockCount} out of stock · threshold ≤ ${lowStockThreshold}`
          : `Items with ≤ ${lowStockThreshold} units`,
      icon: <AlertTriangleIcon size={22} />,
      tone: lowStockCount > 0 ? 'amber' : 'emerald',
      onClick: onViewLowStock,
    },
    {
      id: 'total-value',
      label: 'Total Inventory Value',
      value: formatCurrency(totalInventoryValue),
      helper: 'Combined stock valuation',
      icon: <DollarIcon size={22} />,
      tone: 'emerald',
      onClick: onViewProducts,
    },
  ];

  return (
    <section className="stats-grid" aria-label="Inventory statistics">
      {cards.map((card) => (
        <article
          key={card.id}
          className={`stat-card stat-card--${card.tone}`}
          onClick={card.onClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              card.onClick?.();
            }
          }}
        >
          <div className="stat-card__top">
            <span className="stat-card__label">{card.label}</span>
            <span className={`stat-card__icon stat-card__icon--${card.tone}`}>
              {card.icon}
            </span>
          </div>
          <p className="stat-card__value">{card.value}</p>
          <p className="stat-card__helper">{card.helper}</p>
        </article>
      ))}
    </section>
  );
};

export default StatCards;
