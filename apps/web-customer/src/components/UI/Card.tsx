import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card = ({ children, className = '' }: CardProps) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`card ${className}`}
    >
      {children}
    </motion.div>
  );
};
