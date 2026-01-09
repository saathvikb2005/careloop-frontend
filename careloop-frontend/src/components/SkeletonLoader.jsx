import React from 'react';
import './SkeletonLoader.css';

/**
 * SkeletonLoader Component
 * 
 * Provides placeholder loading screens for content
 * Improves perceived performance while data loads
 */

// Generic skeleton element
export const Skeleton = ({ 
  width = '100%', 
  height = '20px', 
  borderRadius = '4px',
  className = ''
}) => (
  <div 
    className={`skeleton ${className}`}
    style={{ width, height, borderRadius }}
  />
);

// Skeleton for vitals card
export const VitalsCardSkeleton = () => (
  <div className="skeleton-card">
    <Skeleton width="60%" height="24px" className="mb-1" />
    <Skeleton width="40%" height="36px" className="mb-2" />
    <Skeleton width="80%" height="16px" />
  </div>
);

// Skeleton for alert item
export const AlertSkeleton = () => (
  <div className="skeleton-alert">
    <div className="skeleton-alert-header">
      <Skeleton width="40px" height="40px" borderRadius="50%" />
      <div style={{ flex: 1 }}>
        <Skeleton width="70%" height="20px" className="mb-1" />
        <Skeleton width="50%" height="16px" />
      </div>
    </div>
    <Skeleton width="100%" height="14px" className="mt-1" />
  </div>
);

// Skeleton for patient profile
export const ProfileSkeleton = () => (
  <div className="skeleton-profile">
    <div className="skeleton-profile-header">
      <Skeleton width="80px" height="80px" borderRadius="50%" />
      <div style={{ flex: 1 }}>
        <Skeleton width="60%" height="28px" className="mb-1" />
        <Skeleton width="40%" height="18px" className="mb-1" />
        <Skeleton width="50%" height="16px" />
      </div>
    </div>
    <div className="skeleton-profile-details">
      <Skeleton width="100%" height="18px" className="mb-1" />
      <Skeleton width="100%" height="18px" className="mb-1" />
      <Skeleton width="80%" height="18px" className="mb-1" />
      <Skeleton width="90%" height="18px" />
    </div>
  </div>
);

// Skeleton for table rows
export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <div className="skeleton-table">
    {[...Array(rows)].map((_, rowIndex) => (
      <div key={rowIndex} className="skeleton-table-row">
        {[...Array(columns)].map((_, colIndex) => (
          <Skeleton 
            key={colIndex} 
            width={`${100 / columns}%`} 
            height="20px"
            className="skeleton-table-cell"
          />
        ))}
      </div>
    ))}
  </div>
);

// Skeleton for dashboard
export const DashboardSkeleton = () => (
  <div className="skeleton-dashboard">
    <Skeleton width="300px" height="36px" className="mb-3" />
    <div className="skeleton-grid">
      <VitalsCardSkeleton />
      <VitalsCardSkeleton />
      <VitalsCardSkeleton />
      <VitalsCardSkeleton />
    </div>
    <Skeleton width="250px" height="28px" className="mt-4 mb-2" />
    <AlertSkeleton />
    <AlertSkeleton />
    <AlertSkeleton />
  </div>
);

// Skeleton for list items
export const ListSkeleton = ({ items = 5 }) => (
  <div className="skeleton-list">
    {[...Array(items)].map((_, index) => (
      <div key={index} className="skeleton-list-item">
        <Skeleton width="100%" height="20px" className="mb-1" />
        <Skeleton width="70%" height="16px" />
      </div>
    ))}
  </div>
);

export default Skeleton;
