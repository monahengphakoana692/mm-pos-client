import type { ReactNode } from "react";
import { Search } from "lucide-react";

type ManagerFilterBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  onReset?: () => void;
  children?: ReactNode;
};

export default function ManagerFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  onReset,
  children
}: ManagerFilterBarProps) {
  return (
    <div className="m-filterbar">
      <div className="m-search">
        <Search size={16} />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Search"
        />
      </div>
      {children}
      {onReset && (
        <button type="button" className="m-btn m-btn--ghost m-btn--sm" onClick={onReset}>
          Reset
        </button>
      )}
    </div>
  );
}
