export const RiskBadge = ({ level }) => {
  const normalized = (level || 'Low').toLowerCase();
  return <span className={`risk-badge risk-${normalized}`}>{level} Risk</span>;
};
