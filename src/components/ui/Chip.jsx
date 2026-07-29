import { motion } from "framer-motion";

const Chip = ({
  label,
  selected = false,
  onClick,
  disabled = false,
  className = "",
}) => {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={`
        px-5
        py-2
        rounded-full
        text-sm
        font-medium
        transition-all
        duration-300
        border
        shadow-sm
        ${
          selected
            ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-blue-600 shadow-md"
            : "bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-400"
        }
        ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer"
        }
        ${className}
      `}
    >
      {label}
    </motion.button>
  );
};

export default Chip;