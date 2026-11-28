import React from 'react';
import { ItemCategory } from '../types';

interface PartIconProps {
  partName: string;
  className?: string;
}

/**
 * Warframe-inspired schematic icons for component slots (Blueprint, Carapace, Cerebrum, Systems, etc.)
 */
export const PartIcon: React.FC<PartIconProps> = ({ partName, className = 'w-6 h-6' }) => {
  const n = partName.toLowerCase();

  // Blueprint (grid schematic like AlecaFrame's dark blueprint tile)
  if (n.includes('blueprint')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.85" />
        <path d="M3 9h18M3 15h18M9 3v18M15 3v18" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.35" />
        <path d="M12 6.5l4.5 5.5-4.5 5.5L7.5 12 12 6.5z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }

  // Carapace / Chassis / Harness (armor torso/shell)
  if (n.includes('carapace') || n.includes('chassis') || n.includes('harness')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M6.5 5L12 3.5 17.5 5 20 9.5l-2.5 2V18L12 20.5 6.5 18v-6.5L4 9.5 6.5 5z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 3.5v17M8.5 9.5h7M9.5 14h5" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.7" />
      </svg>
    );
  }

  // Cerebrum / Neuroptics (helmet / sensor dome)
  if (n.includes('cerebrum') || n.includes('neuroptics')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M5 13a7 7 0 0114 0v3.5a2 2 0 01-2 2H7a2 2 0 01-2-2V13z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M8 13.5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="12" cy="9.5" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  // Systems (core tech module)
  if (n.includes('systems')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Wings (Archwing)
  if (n.includes('wings')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 14L3 6l2.5 8.5L12 17l6.5-2.5L21 6l-9 8z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 14v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Barrel / Barrels
  if (n.includes('barrel')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 17L17 4l3 3L7 20l-3-3z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M13 8l3 3M9 12l3 3" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }

  // Receiver / Receivers
  if (n.includes('receiver')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 9h14l2 3-2 3h-5l-2 3H7l1-3H4V9z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="12" r="1.2" fill="currentColor" />
      </svg>
    );
  }

  // Stock
  if (n.includes('stock')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 15.5l6.5-3.5 6.5-4 3 1.5-2.5 5-6 1.5-4.5 3.5-3-4z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Link / Band / Buckle
  if (n.includes('link') || n.includes('band') || n.includes('buckle')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="8" width="9" height="8" rx="3.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="8" width="9" height="8" rx="3.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  // Whole Weapon
  if (n.includes('whole')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M3 14.5l9-9 2.5 1.5 5.5-2.5-2 4.5 2 1.5-6.5 6.5-2-1.5-3.5 3.5-5-4.5z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Generic component hexagon
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9L12 3z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
};

/**
 * Vaulted Chest Icon matching AlecaFrame's Vaulted Prime icon
 */
export const VaultedIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 9.5C4 7.5 7 6 12 6s8 1.5 8 3.5V18a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 18V9.5z"
      fill="currentColor"
      fillOpacity="0.15"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path d="M4 11.5h16" stroke="currentColor" strokeWidth="1.5" />
    <rect x="10.2" y="10" width="3.6" height="4" rx="0.8" fill="currentColor" />
  </svg>
);

/**
 * Fallback silhouette portrait when item image is loading or unavailable
 */
export const CategorySilhouette: React.FC<{ category: ItemCategory; className?: string }> = ({
  category,
  className = 'w-12 h-12',
}) => {
  switch (category) {
    case 'Companion':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="20" r="9" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.12" />
          <circle cx="24" cy="20" r="3" fill="currentColor" />
          <path d="M12 24l-5 8 8-3M36 24l5 8-8-3M19 31l5 8 5-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Archwing':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 26L6 12l5 16 13 5 13-5 5-16-18 14z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.14" strokeLinejoin="round" />
          <circle cx="24" cy="21" r="3.5" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'Warframe':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M24 8l5 5-2 6h-6l-2-6 5-5zM14 23l10-3 10 3-3 17H17l-3-17z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.12" strokeLinejoin="round" />
        </svg>
      );
    case 'Melee':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M10 38L36 12l2-4-4 2L8 36l2 2zM12 28l8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path d="M7 27l18-12 16-4-4 8-10 4-5 6-4-2-7 5-4-5z" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.12" strokeLinejoin="round" />
        </svg>
      );
  }
};
