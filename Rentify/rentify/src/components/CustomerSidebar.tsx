import { Link } from 'react-router-dom';
import { LayoutDashboard, FileText, Heart, User, MessageSquare, Car, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

const links = [
  { title: 'Overview', icon: LayoutDashboard, section: 'overview' },
  { title: 'My Bookings', icon: FileText, section: 'bookings' },
  { title: 'Saved Cars', icon: Heart, section: 'favorites' },
  { title: 'Profile', icon: User, section: 'profile' },
  { title: 'Support', icon: MessageSquare, section: 'support' },
];

interface Props {
  activeSection?: string;
  onSectionChange?: (s: string) => void;
}

export function CustomerSidebar({ activeSection, onSectionChange }: Props) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { signOut } = useAuth();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarContent>
        <div className="flex h-14 items-center gap-2 px-4">
          <Car className="h-6 w-6 shrink-0 text-primary" />
          {!collapsed && <span className="font-heading text-lg font-bold tracking-wider text-foreground">MY ACCOUNT</span>}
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
        <Button variant="ghost" size="sm" onClick={signOut} className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive">
          <LogOut className="h-4 w-4" />
          {!collapsed && <span>Logout</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
