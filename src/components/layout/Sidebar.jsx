import { cn } from "../../lib/utils/cn";
import Badge from "../ui/Badge";

function Sidebar({
  items = [],
  footer,
  collapsed = false,
  className,
  onNavigate,
}) {
  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border-default bg-bg-elevated/80 backdrop-blur-xl transition-all duration-300",
        collapsed ? "w-[72px]" : "w-64",
        className
      )}
    >
      <div className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => {
          const content = (
            <>
              <span className="shrink-0 text-lg" aria-hidden="true">
                {item.icon}
              </span>
              {!collapsed && (
                <>
                  <span className="flex-1 truncate text-sm">{item.label}</span>
                  {item.badge && <Badge size="sm">{item.badge}</Badge>}
                </>
              )}
            </>
          );

          const itemClass = cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
            item.active
              ? "bg-primary-500/15 text-primary-100"
              : "text-text-muted hover:bg-glass-hover hover:text-text-secondary"
          );

          return item.href ? (
            <a key={item.label} href={item.href} className={itemClass} aria-current={item.active ? "page" : undefined}>
              {content}
            </a>
          ) : (
            <button key={item.label} type="button" className={itemClass} onClick={() => onNavigate?.(item)}>
              {content}
            </button>
          );
        })}
      </div>

      {footer && !collapsed && <div className="border-t border-border-default p-3">{footer}</div>}
    </aside>
  );
}

export default Sidebar;