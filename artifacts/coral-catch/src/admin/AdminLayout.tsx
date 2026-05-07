import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";

const navItems = [
  { path: "/admin", label: "Dashboard", icon: "▪" },
  { path: "/admin/orders", label: "Orders", icon: "▪" },
  { path: "/admin/products", label: "Products", icon: "▪" },
  { path: "/admin/returns", label: "Returns", icon: "▪" },
  { path: "/admin/users", label: "Users", icon: "▪" },
  { path: "/admin/faqs", label: "FAQs", icon: "▪" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      navigate("/login");
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-60 bg-[#1a3a5c] text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10">
          <div className="text-xl font-bold text-white">Coral Catch</div>
          <div className="text-xs text-teal-300 mt-0.5">Admin Panel</div>
        </div>
        <nav className="flex-1 py-4">
          {navItems.map((item) => {
            const isActive =
              item.path === "/admin"
                ? location === "/admin"
                : location.startsWith(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#20c997] text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-white/50 hover:text-white transition-colors"
          >
            Back to Store
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-800">
            {navItems.find((n) =>
              n.path === "/admin"
                ? location === "/admin"
                : location.startsWith(n.path)
            )?.label ?? "Admin"}
          </h1>
          <div className="text-sm text-gray-500">
            Signed in as <span className="font-medium text-gray-700">{user.name}</span>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-8">{children}</main>
      </div>
    </div>
  );
}
