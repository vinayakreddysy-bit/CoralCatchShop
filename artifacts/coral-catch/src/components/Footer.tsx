import { Link } from "wouter";
import logoPath from "@assets/file_00000000349c71fa9abe546f9f915582_1778172693141.png";

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <img src={logoPath} alt="Coral Catch" className="h-12 mb-4 brightness-0 invert" />
            <p className="text-primary-foreground/70 text-sm leading-relaxed max-w-sm">
              Premium organic fish food, hand-selected fish, and quality accessories. We care for your aquatic companions as much as you do.
            </p>
            <p className="text-primary-foreground/50 text-xs mt-4">support@coralcatch.in</p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider mb-4 text-secondary">Shop</h3>
            <ul className="space-y-2">
              {[
                { href: "/shop", label: "All Products" },
                { href: "/shop/premium-food", label: "Premium Food" },
                { href: "/shop/fishes", label: "Fishes" },
                { href: "/shop/accessories", label: "Accessories" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-primary-foreground/70 text-sm hover:text-primary-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider mb-4 text-secondary">Support</h3>
            <ul className="space-y-2">
              {[
                { href: "/faq", label: "FAQ" },
                { href: "/returns", label: "Return / Exchange" },
                { href: "/orders", label: "My Orders" },
                { href: "/privacy", label: "Privacy Policy" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-primary-foreground/70 text-sm hover:text-primary-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-primary-foreground/50 text-xs">
            &copy; {new Date().getFullYear()} Coral Catch. All rights reserved.
          </p>
          <p className="text-primary-foreground/50 text-xs">
            100% Organic &bull; Homemade &bull; Premium Quality
          </p>
        </div>
      </div>
    </footer>
  );
}
