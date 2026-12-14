import {
  LayoutDashboard,
  Users,
  Shield,
  Building2,
  FileText,
  Settings,
  LogOut,
  History,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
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
} from "@/components/ui/sidebar";

// Define navigation items with role requirements
const allNavItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    roles: ["admin", "manager"],
  },
  { title: "Users", url: "/users", icon: Users, roles: ["admin"] },
  { title: "Roles", url: "/roles", icon: Shield, roles: ["admin"] },
  {
    title: "Companies",
    url: "/companies",
    icon: Building2,
    roles: ["admin", "manager"],
  },
  {
    title: "NRC Processes",
    url: "/nrc-processes",
    icon: FileText,
    roles: ["admin", "manager", "user"],
  },
  { title: "Audit Logs", url: "/audit-logs", icon: History, roles: ["admin"] },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
    roles: ["admin", "manager", "user"],
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <div className="sidebar-gradient h-full flex flex-col">
        <div className="px-4 py-5 border-b border-sidebar-border">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                <FileText className="w-4 h-4 text-sidebar-primary-foreground" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-sidebar-accent-foreground">
                  IMS
                </h1>
                <p className="text-[10px] text-sidebar-muted">
                  Immigration Management
                </p>
              </div>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center mx-auto">
              <FileText className="w-4 h-4 text-sidebar-primary-foreground" />
            </div>
          )}
        </div>

        <SidebarContent className="flex-1 py-2">
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-muted text-[10px] uppercase tracking-wider px-4 mb-1">
              {!collapsed && "Navigation"}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {allNavItems
                  .filter(
                    (item) => user?.role && item.roles.includes(user.role),
                  )
                  .map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild className="h-9">
                        <NavLink
                          to={item.url}
                          end={item.url === "/"}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-sidebar-foreground rounded-md transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                        >
                          <item.icon className="w-4 h-4 shrink-0" />
                          {!collapsed && <span>{item.title}</span>}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-3">
          {!collapsed && user && (
            <div className="px-1 mb-2">
              <p className="text-xs font-medium text-sidebar-accent-foreground">
                {user.username}
              </p>
              <p className="text-[10px] text-sidebar-muted capitalize">
                {user.role}
              </p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm text-sidebar-foreground rounded-md hover:bg-sidebar-accent hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
}
