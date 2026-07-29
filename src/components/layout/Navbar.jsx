import { cn } from "../../lib/utils/cn";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";

function Navbar({
  logo,
  title = "Adaptive Learning Assistant",
  navItems = [],
  actions,
  user,
  onMenuClick,
  className,
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border-default bg-bg-base/80 backdrop-blur-xl",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          {onMenuClick && (
            <Button variant="ghost" size="sm" className="lg:hidden" onClick={onMenuClick} aria-label="Open menu">
              ☰
            </Button>
          )}
          {logo}
          <span className="hidden text-sm font-semibold text-text-primary sm:inline">{title}</span>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm transition-colors",
                item.active
                  ? "bg-glass-hover text-text-primary"
                  : "text-text-muted hover:bg-glass hover:text-text-secondary"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {actions}
          {user && <Avatar name={user.name} src={user.avatar} size="sm" status={user.status} />}
        </div>
      </div>
    </header>
  );
}

export default Navbar;