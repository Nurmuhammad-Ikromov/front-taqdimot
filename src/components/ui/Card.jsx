import { motion } from 'framer-motion';

const Card = ({ children, className = '', hover = false, glass = false, onClick, animate = true }) => {
  const base = glass
    ? 'bg-white/70 backdrop-blur-xl border border-white/30 shadow-glass'
    : 'bg-white border border-slate-100 shadow-sm';

  const hoverStyles = hover ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200' : '';

  if (!animate) {
    return (
      <div onClick={onClick} className={`rounded-2xl ${base} ${hoverStyles} ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`rounded-2xl ${base} ${hoverStyles} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-b border-slate-100 ${className}`}>{children}</div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`px-6 py-4 ${className}`}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-t border-slate-100 ${className}`}>{children}</div>
);

export default Card;
