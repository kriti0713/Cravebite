'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, History, MapPin, Star, ChevronRight } from 'lucide-react';

interface SidebarProps {
  userName: string;
}

export default function DashboardSidebar({ userName }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Order History', href: '/dashboard/orders', icon: History },
  ];

  return (
    <aside className="dashboard-sidebar glass-panel animate-fade-in-left">
      <div className="sidebar-profile">
        <div className="profile-avatar">
          {userName?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className="profile-info">
          <span className="profile-name">{userName}</span>
          <span className="profile-role">Customer</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: isActive ? 1 : 0 }} />
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
