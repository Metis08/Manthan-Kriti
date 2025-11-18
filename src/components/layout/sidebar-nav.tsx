
'use client';
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  BookText,
  FileCode2,
  Github,
  Home,
  LayoutTemplate,
  MessageCircleQuestion,
  Search,
  Triangle,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/repositories", label: "Repositories", icon: Github },
  { href: "/analysis", label: "Analysis", icon: Search },
  { href: "/code-files", label: "Code Files", icon: FileCode2 },
  { href: "/documentation", label: "Documentation", icon: BookText },
  { href: "/q-and-a", label: "Q & A", icon: MessageCircleQuestion },
  { href: "/ui-projects", label: "UI Projects", icon: LayoutTemplate },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2">
            <Triangle className="size-6 text-primary" />
            <span className="font-headline text-lg font-semibold text-foreground">Code Insights</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <Link href={link.href} passHref>
                <SidebarMenuButton
                  isActive={pathname.startsWith(link.href) && (link.href !== '/' || pathname === '/')}
                  tooltip={{
                    children: link.label,
                  }}
                >
                  <link.icon />
                  <span>{link.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </>
  );
}
