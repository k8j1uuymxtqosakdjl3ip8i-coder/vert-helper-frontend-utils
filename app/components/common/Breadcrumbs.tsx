import { Link } from "@remix-run/react";

interface Item {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Item[] }) {
  return (
    <nav className="flex items-center gap-2 text-sm text-slate-600">
      {items.map((item, index) => (
        <div key={`${item.label}-${String(index)}`} className="flex items-center gap-2">
          {item.to ? (
            <Link className="font-medium text-cyan-700 hover:underline" to={item.to}>
              {item.label}
            </Link>
          ) : (
            <span>{item.label}</span>
          )}
          {index < items.length - 1 ? <span>/</span> : null}
        </div>
      ))}
    </nav>
  );
}
