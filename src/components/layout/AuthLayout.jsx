import { cn } from "../../lib/utils/cn";
import { Card } from "../ui/Card";

function LoginIllustration() {
  return (
    <svg
      viewBox="0 0 400 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full max-w-sm"
      aria-hidden="true"
    >
      <circle cx="320" cy="80" r="40" fill="rgb(139 92 246 / 0.15)" />
      <circle cx="60" cy="400" r="56" fill="rgb(99 102 241 / 0.12)" />
      <rect x="80" y="300" width="240" height="12" rx="6" fill="rgb(139 92 246 / 0.2)" />
      <rect x="100" y="280" width="200" height="100" rx="12" fill="rgb(255 255 255 / 0.6)" />
      <rect x="110" y="290" width="180" height="70" rx="6" fill="rgb(199 210 254 / 0.5)" />
      <circle cx="340" cy="260" r="24" fill="rgb(251 191 36 / 0.6)" />
      <rect x="328" y="248" width="24" height="40" rx="4" fill="rgb(251 191 36 / 0.4)" />
      <ellipse cx="200" cy="370" rx="80" ry="8" fill="rgb(139 92 246 / 0.15)" />
      <circle cx="200" cy="220" r="36" fill="rgb(253 186 116 / 0.9)" />
      <path
        d="M176 256c0-14 11-24 24-24s24 10 24 24v20h-48v-20z"
        fill="rgb(129 140 248 / 0.9)"
      />
      <rect x="160" y="276" width="80" height="70" rx="16" fill="rgb(99 102 241 / 0.85)" />
      <rect x="175" y="310" width="50" height="6" rx="3" fill="rgb(255 255 255 / 0.5)" />
      <rect x="130" y="330" width="30" height="50" rx="8" fill="rgb(129 140 248 / 0.7)" />
      <rect x="240" y="330" width="30" height="50" rx="8" fill="rgb(129 140 248 / 0.7)" />
      <text x="40" y="120" fill="rgb(139 92 246 / 0.25)" fontSize="14" fontFamily="monospace">
        f(x) = log(n)
      </text>
      <text x="280" y="420" fill="rgb(99 102 241 / 0.25)" fontSize="12" fontFamily="monospace">
        O(n)
      </text>
    </svg>
  );
}

function RegisterIllustration() {
  return (
    <svg
      viewBox="0 0 400 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full max-w-sm"
      aria-hidden="true"
    >
      <circle cx="340" cy="100" r="48" fill="rgb(139 92 246 / 0.12)" />
      <circle cx="50" cy="350" r="40" fill="rgb(99 102 241 / 0.1)" />
      <rect x="120" y="320" width="60" height="80" rx="4" fill="rgb(167 139 250 / 0.7)" />
      <rect x="170" y="300" width="60" height="100" rx="4" fill="rgb(139 92 246 / 0.8)" />
      <rect x="220" y="280" width="60" height="120" rx="4" fill="rgb(99 102 241 / 0.85)" />
      <rect x="145" y="305" width="50" height="8" rx="2" fill="rgb(255 255 255 / 0.4)" />
      <rect x="195" y="285" width="50" height="8" rx="2" fill="rgb(255 255 255 / 0.4)" />
      <rect x="245" y="265" width="50" height="8" rx="2" fill="rgb(255 255 255 / 0.4)" />
      <ellipse cx="200" cy="400" rx="90" ry="10" fill="rgb(139 92 246 / 0.15)" />
      <circle cx="200" cy="200" r="34" fill="rgb(253 186 116 / 0.9)" />
      <path
        d="M178 234c0-12 10-22 22-22s22 10 22 22v18h-44v-18z"
        fill="rgb(129 140 248 / 0.9)"
      />
      <rect x="164" y="252" width="72" height="64" rx="14" fill="rgb(99 102 241 / 0.85)" />
      <rect x="220" y="270" width="36" height="48" rx="6" fill="rgb(255 255 255 / 0.7)" />
      <rect x="226" y="278" width="24" height="32" rx="2" fill="rgb(199 210 254 / 0.6)" />
      <rect x="175" y="316" width="22" height="44" rx="8" fill="rgb(129 140 248 / 0.7)" />
      <rect x="203" y="316" width="22" height="44" rx="8" fill="rgb(129 140 248 / 0.7)" />
      <text x="50" y="150" fill="rgb(139 92 246 / 0.25)" fontSize="13" fontFamily="monospace">
        {"{ }"}
      </text>
      <text x="290" y="380" fill="rgb(99 102 241 / 0.25)" fontSize="12" fontFamily="monospace">
        array[]
      </text>
    </svg>
  );
}

const illustrations = {
  login: LoginIllustration,
  register: RegisterIllustration,
};

function AuthLayout({ variant = "login", children, className }) {
  const Illustration = illustrations[variant] ?? LoginIllustration;

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-base bg-[radial-gradient(ellipse_at_top,_rgb(109_40_217_/_0.18),_transparent_55%)] px-4 py-8 sm:px-6">
      <Card
        className={cn(
          "w-full max-w-4xl overflow-hidden border-white/10 bg-white shadow-modal",
          className
        )}
      >
        <div className="flex min-h-[560px] flex-col lg:flex-row">
          <div
            aria-hidden="true"
            className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 p-10 lg:flex lg:w-[45%]"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(139_92_246_/_0.12),transparent_50%)]" />
            <Illustration />
          </div>

          <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 lg:px-12">
            {children}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default AuthLayout;
