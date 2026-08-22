const AvailabilityBadge = ({ availability }) => {
  if (availability === 'In Stock') return <span className="badge-in-stock">● In Stock</span>;
  if (availability === 'Out of Stock') return <span className="badge-out-stock">● Out of Stock</span>;
  if (availability === 'Low Stock') return <span className="badge-low-stock">⚠ Low Stock</span>;
  return <span className="badge-in-stock">{availability}</span>;
};

export default AvailabilityBadge;
