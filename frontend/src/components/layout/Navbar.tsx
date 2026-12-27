import { Bell, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { formatStatus } from '../../utils/formatters';

interface NavbarProps {
  onMenuClick?: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

const Navbar = ({ onMenuClick, searchQuery, onSearchChange }: NavbarProps) => {
  const { user } = useAuth();
  const isControlled = onSearchChange !== undefined;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3.5">
      <div className="flex items-center gap-4">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div className="relative hidden sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            value={isControlled ? (searchQuery ?? '') : undefined}
            onChange={
              isControlled ? (e) => onSearchChange(e.target.value) : undefined
            }
            className="w-64 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-8 text-sm text-slate-700 outline-none focus:border-[#2546c4] focus:bg-white"
          />
          {isControlled && searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>

        {user && (
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">
                {formatStatus(user.role)}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2546c4] text-sm font-semibold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
