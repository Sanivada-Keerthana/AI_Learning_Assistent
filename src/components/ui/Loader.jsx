import { motion } from "framer-motion";
import { cn } from "../../lib/utils/cn";

function Loader({ className, label = "Loading..." }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-8", className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="size-10 rounded-full border-2 border-primary-500/20 border-t-primary-400"
      />
      <p className="text-sm text-text-muted">{label}</p>
    </div>
  );
}

export default Loader;
