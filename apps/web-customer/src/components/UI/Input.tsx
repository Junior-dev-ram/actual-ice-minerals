import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface InputProps {
  label?: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export const Input = ({ label, type = 'text', value, onChange, placeholder, required = false, className = '' }: InputProps) => {
  return (
    <div className={`mb-4 ${className}`}>
      {label && <label className="block mb-1 font-medium">{label}</label>}
      <motion.input
        whileFocus={{ scale: 1.02 }}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-4 py-2 bg-white rounded-md border border-gray-300 focus:outline-none focus:border-primary"
      />
    </div>
  );
};
