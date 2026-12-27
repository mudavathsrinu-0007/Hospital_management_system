import { NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  PlaneTakeoff,
  Stethoscope,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar = ({ isOpen = false, onClose }: SidebarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navigation = {
    PATIENT: [
      { label: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
      { label: 'My Profile', path: '/patient/profile', icon: UserCheck },
      { label: 'Appointments', path: '/patient/appointments', icon: CalendarDays },
      { label: 'Prescriptions', path: '/patient/prescriptions', icon: FileText },
      { label: 'Payments', path: '/patient/payments', icon: CreditCard },
    ],

    DOCTOR: [
      { label: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
      { label: 'My Schedule', path: '/doctor/schedules', icon: Clock },
      { label: 'Appointments', path: '/doctor/appointments', icon: CalendarDays },
      { label: 'Leave Requests', path: '/doctor/leaves', icon: PlaneTakeoff },
      { label: 'Prescriptions', path: '/doctor/prescriptions', icon: FileText },
    ],

    SUPER_ADMIN: [
      { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
      { label: 'Departments', path: '/admin/departments', icon: Building2 },
      { label: 'Treatments', path: '/admin/treatments', icon: FileText },
      { label: 'Leave Requests', path: '/admin/leaves', icon: PlaneTakeoff },
      { label: 'User Management', path: '/admin/users', icon: UserCog },
    ],
  };

  if (!user) return null;

  const links = navigation[user.role as keyof typeof navigation] ?? [];

  const handleLogout = async () => {
    await logout();
    onClose?.();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#2546c4] text-white">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2546c4]">
              <HeartPulse className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Smart Hospital
            </span>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav className="mt-2 space-y-1 px-3">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm transition ${
                    isActive
                      ? 'bg-white/15 font-medium text-white'
                      : 'text-blue-100 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom logout */}
      <div className="border-t border-white/15 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm text-blue-100 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
