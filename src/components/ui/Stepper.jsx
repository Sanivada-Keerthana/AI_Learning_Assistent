import { motion } from "framer-motion";
import { LuCheck } from "react-icons/lu";

const Stepper = ({
  totalSteps = 5,
  currentStep = 1,
  labels = [],
  className = "",
}) => {
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }).map((_, index) => {
          const step = index + 1;

          const isCompleted = step < currentStep;
          const isActive = step === currentStep;

          return (
            <div
              key={step}
              className="flex flex-1 items-center last:flex-none"
            >
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className={`
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-full
                    border-2
                    font-semibold
                    transition-all
                    duration-300
                    ${
                      isCompleted
                        ? "bg-green-500 border-green-500 text-white"
                        : isActive
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white border-gray-300 text-gray-500"
                    }
                  `}
                >
                  {isCompleted ? <Check size={18} /> : step}
                </motion.div>

                {/* Label */}
                {labels[index] && (
                  <p
                    className={`
                      mt-2
                      text-xs
                      font-medium
                      text-center
                      ${
                        isActive
                          ? "text-blue-600"
                          : "text-gray-500"
                      }
                    `}
                  >
                    {labels[index]}
                  </p>
                )}
              </div>

              {/* Connecting Line */}
              {step !== totalSteps && (
                <div className="mx-3 h-1 flex-1 rounded-full bg-gray-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: isCompleted ? "100%" : "0%",
                    }}
                    transition={{ duration: 0.4 }}
                    className="h-full rounded-full bg-green-500"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Stepper;