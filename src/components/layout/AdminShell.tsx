import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  FolderGit2,
  CheckSquare,
  ChevronRight,
  LogOut,
  UserCheck,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { BootcampLogo } from '../BootcampLogo';
import { UserProfileDialog } from '../UserProfileDialog';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Students', path: '/students', icon: Users },
  { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
  { name: 'Teams', path: '/teams', icon: Layers },
  { name: 'Projects', path: '/projects', icon: FolderGit2 },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
];

export function AdminShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  // Generate breadcrumb titles
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbItems = pathSegments.map((seg, idx) => {
    const formatted = seg.charAt(0).toUpperCase() + seg.slice(1);
    return { name: formatted, isLast: idx === pathSegments.length - 1 };
  });

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#E2E8F0]/80 flex items-center justify-between shrink-0">
        <BootcampLogo size="md" />
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden text-[#828283]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Navigation Links */}
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          <p className="px-3 py-2 text-[10px] font-medium text-[#828283] uppercase tracking-wider">
            Management
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive: linkActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 min-h-[44px] ${
                    linkActive || isActive
                      ? 'bg-[#F0F5FF] text-[#294683] font-semibold'
                      : 'text-[#474B53] hover:bg-[#F0F5FF] hover:text-[#294683]'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0 text-current" strokeWidth={1.8} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

      {/* Bottom User / Quick Action Area */}
      <div className="p-3 border-t border-[#E2E8F0] space-y-2 bg-white/50 shrink-0">
        <div 
          className="p-2.5 rounded-lg border border-[#E2E8F0] bg-white flex items-center gap-3 cursor-pointer hover:border-[#2D69EB]/30 transition-colors"
          onClick={() => setProfileOpen(true)}
        >
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={user?.name}
            className="h-9 w-9 rounded-full object-cover shrink-0 border border-[#2D69EB]/20"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[#0A0A0A] truncate">{user?.name}</p>
            <p className="text-[10px] text-[#828283] truncate">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="flex-1 text-[#474B53] hover:text-red-600 hover:bg-red-50"
            title="Logout to Login Page"
          >
            <LogOut className="mr-1.5 h-4 w-4" strokeWidth={1.8} />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFA] font-sans antialiased overflow-hidden relative">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-[260px] bg-[#F8FAFA] border-r border-[#E2E8F0] z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[240px] shrink-0 bg-[#F8FAFA] border-r border-[#E2E8F0] flex-col justify-between h-full z-20">
        <SidebarContent />
      </aside>

      {/* Main Container Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F7F9FA]">
        {/* Topbar */}
        <header className="h-16 shrink-0 bg-white border-b border-[#E2E8F0] px-4 md:px-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-[#0A0A0A] hover:bg-[#F0F5FF]"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Dynamic Breadcrumbs */}
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-[#828283] overflow-hidden">
              <span className="font-medium text-[#0A0A0A] shrink-0">Home</span>
              {breadcrumbItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight className="h-3.5 w-3.5 text-[#828283] shrink-0" strokeWidth={1.75} />
                  <span className={`truncate ${item.isLast ? 'font-semibold text-[#0A0A0A]' : ''}`}>
                    {item.name}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Topbar Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="text-xs font-medium text-[#828283] hidden md:inline">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </header>

        {/* Scrollable Content View */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <div className="max-w-[1200px] mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      <UserProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
