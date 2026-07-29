import { motion } from "framer-motion";

const OptionCard = ({
  icon,
  title,
  description,
  selected = false,
  onClick,
  disabled = false,
  className = "",
}) => {
  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.03 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`
        relative
        flex
        flex-col
        items-center
        justify-center
        gap-3
        rounded-2xl
        border
        p-5
        cursor-pointer
        transition-all
        duration-300
        shadow-sm
        min-h-[140px]
        ${
          selected
            ? "bg-gradient-to-br from-blue-500 to-cyan-500 text-white border-blue-500 shadow-lg"
            : "bg-white border-gray-200 hover:border-blue-400 hover:shadow-md"
        }
        ${
          disabled
            ? "opacity-50 cursor-not-allowed"
            : ""
        }
        ${className}
      `}
    >
      {/* Icon */}
      <div
        className={`
          w-12
          h-12
          rounded-full
          flex
          items-center
          justify-center
          transition-all
          duration-300
          ${
            selected
              ? "bg-white/20 text-white"
              : "bg-blue-100 text-blue-600"
          }
        `}
      >
        {icon}
      </div>

      {/* Title */}
      <h3
        className={`
          text-base
          font-semibold
          text-center
          ${
            selected
              ? "text-white"
              : "text-gray-800"
          }
        `}
      >
        {title}
      </h3>

      {/* Optional Description */}
      {description && (
        <p
          className={`
            text-xs
            text-center
            ${
              selected
                ? "text-blue-100"
                : "text-gray-500"
            }
          `}
        >
          {description}
        </p>
      )}

      {/* Selected Indicator */}
      {selected && (
        <motion.div
          layoutId="selectedCard"
          className="absolute top-3 right-3 w-3 h-3 rounded-full bg-white"
        />
      )}
    </motion.div>
  );
};

export default OptionCard;