import { Link, useLocation } from 'react-router-dom';
import { Car, LayoutDashboard, FileText, Settings, Users, Shield, Wrench, Banknote, LogOut, MessageSquare } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { NavLink } from '@/components/NavLink';
import { Button } from '@/components/ui/button';

const adminLinks = [
  { title: 'Overview', url: '/admin', icon: LayoutDashboard, section: 'overview' },
  { title: 'Vendors', url: '/admin?tab=vendors', icon: Users, section: 'vendors' },
  { title: 'Vehicles', url: '/admin?tab=vehicles', icon: Car, section: 'vehicles' },
  { title: 'Bookings', url: '/admin?tab=bookings', icon: FileText, section: 'bookings' },
  { title: 'Messages', url: '/admin?tab=messages', icon: MessageSquare, section: 'messages' },
];

const vendorLinks = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard, section: 'dashboard' },
  { title: 'My Fleet', url: '/dashboard?tab=fleet', icon: Car, section: 'fleet' },
  { title: 'Leads', url: '/dashboard?tab=leads', icon: FileText, section: 'leads' },
  { title: 'Earnings', url: '/dashboard?tab=earnings', icon: Banknote, section: 'earnings' },
];

interface DashboardSidebarProps {
  activeSection?: string;
  onSectionChange?: (section: string) => void;
  variant: 'admin' | 'vendor';
}

export function DashboardSidebar({ activeSection, onSectionChange, variant }: DashboardSidebarProps) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { signOut } = useAuth();
  const links = variant === 'admin' ? adminLinks : vendorLinks;

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent>
        {/* Brand */}
        <div className="flex h-14 items-center gap-2 px-4">
          {variant === 'admin' ? (
            <Shield className="h-6 w-6 shrink-0 text-primary" />
          ) : (
            <Car className="h-6 w-6 shrink-0 text-primary" />
          )}
          {!collapsed && (
            <span className="font-heading text-lg font-bold tracking-wider text-foreground">
              {variant === 'admin' ? 'ADMIN' : 'VENDOR'}
            </span>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild={false}
                    onClick={() => onSectionChange?.(item.section)}
                    className={`cursor-pointer transition-colors ${
                      activeSection === item.section
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    }`}
                  >
                    <item.icon className="mr-2 h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.title}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <Link to="/">
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground">
            <Car className="h-4 w-4" />
            {!collapsed && <span>Back to Site</span>}
          </Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span>Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
