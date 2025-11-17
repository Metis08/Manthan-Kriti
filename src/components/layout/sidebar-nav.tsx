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
  LayoutTemplate,
  MessageCircleQuestion,
  Triangle,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/repositories", label: "Repositories", icon: Github },
  { href: "/code-files", label: "Code Files", icon: FileCode2 },
  { href: "/documentation", label: "Documentation", icon: BookText },
  { href: "/q-and-a", label: "Q &amp; A", icon: MessageCircleQuestion },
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
              <Link href={link.href} legacyBehavior passHref>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith(link.href)}
                  tooltip={{
                    children: link.label,
                  }}
                >
                  <a>
                    <link.icon />
                    <span>{link.label}</span>
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </>
  );
}
