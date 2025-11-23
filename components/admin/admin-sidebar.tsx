import Link from "next/link";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/produkty", label: "Produkty" },
  { href: "/admin/zamowienia", label: "Zamówienia" },
  { href: "/admin/uzytkownicy", label: "Użytkownicy" },
];

export function AdminSidebar({ locale }: { locale: string }) {
  return (
    <aside className="hidden w-60 flex-shrink-0 border-r bg-muted/40 p-6 lg:block">
      <p className="mb-6 text-lg font-semibold">Panel</p>
      <nav className="space-y-2 text-sm">
        {links.map((link) => (
          <Link key={link.href} href={`/${locale}${link.href}`} className="block rounded-md px-3 py-2 text-muted-foreground hover:bg-background hover:text-foreground">
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
