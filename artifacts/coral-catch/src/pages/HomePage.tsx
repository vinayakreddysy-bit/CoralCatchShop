import { useLocation } from "wouter";
import { ArrowRight, Shield, Truck, RefreshCw, Award } from "lucide-react";
import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { data: featured, isLoading: loadingFeatured } = useGetFeaturedProducts();
  const { data: categories } = useListCategories();

  const categoryMeta: Record<string, { color: string; desc: string }> = {
    "premium-food": { color: "bg-primary", desc: "100% organic homemade fish food" },
    "fishes": { color: "bg-secondary", desc: "Healthy, vibrant aquarium fish" },
    "accessories": { color: "bg-primary/80", desc: "Quality aquarium accessories" },
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-primary text-primary-foreground overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 20px,
              rgba(255,255,255,0.1) 20px,
              rgba(255,255,255,0.1) 40px
            )`,
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-secondary/20 text-secondary px-3 py-1.5 rounded-full text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-secondary rounded-full inline-block" />
              Premium Aquatics — Est. 2024
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
              Your Fish Deserve<br />
              <span className="text-secondary">The Very Best</span>
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/80 leading-relaxed">
              Discover our range of 100% organic homemade fish food, hand-picked live fish, and premium aquarium accessories. Crafted with care for your aquatic companions.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <button
                data-testid="button-shop-now"
                onClick={() => setLocation("/shop")}
                className="flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary/90 transition-colors"
              >
                Shop Now <ArrowRight size={18} />
              </button>
              <button
                onClick={() => setLocation("/faq")}
                className="flex items-center gap-2 bg-white/10 text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-colors border border-white/20"
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" className="fill-white w-full" preserveAspectRatio="none">
            <path d="M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: "2-4 Day Delivery", desc: "Fast shipping across India" },
              { icon: Shield, title: "100% Organic", desc: "Homemade natural ingredients" },
              { icon: RefreshCw, title: "Easy Exchange", desc: "Hassle-free return policy" },
              { icon: Award, title: "Premium Quality", desc: "Hand-selected products" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <item.icon size={20} className="text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-foreground text-sm">{item.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-foreground">Shop by Category</h2>
            <p className="text-muted-foreground mt-2">Everything your aquarium needs, in one place</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(categories ?? [
              { id: 1, name: "Premium Food", slug: "premium-food", description: "100% organic homemade fish food" },
              { id: 2, name: "Fishes", slug: "fishes", description: "Healthy, vibrant aquarium fish" },
              { id: 3, name: "Accessories", slug: "accessories", description: "Quality aquarium accessories" },
            ]).map((cat) => {
              const meta = categoryMeta[cat.slug] ?? { color: "bg-primary", desc: cat.description ?? "" };
              return (
                <button
                  key={cat.id}
                  data-testid={`card-category-${cat.slug}`}
                  onClick={() => setLocation(`/shop/${cat.slug}`)}
                  className={`${meta.color} text-white rounded-2xl p-8 text-left hover:opacity-90 transition-all hover:scale-[1.02] group`}
                >
                  <h3 className="text-2xl font-bold">{cat.name}</h3>
                  <p className="mt-2 text-white/80 text-sm">{meta.desc || cat.description}</p>
                  <div className="mt-4 flex items-center gap-1 text-sm font-medium">
                    Shop Now <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-foreground">Featured Products</h2>
              <p className="text-muted-foreground mt-1">Handpicked favourites from our collection</p>
            </div>
            <button
              onClick={() => setLocation("/shop")}
              className="hidden sm:flex items-center gap-1.5 text-primary font-medium hover:underline"
            >
              View All <ArrowRight size={16} />
            </button>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="rounded-xl overflow-hidden border border-border">
                  <Skeleton className="aspect-[4/3] w-full" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (featured ?? []).length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg">No featured products yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {(featured ?? []).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <button
              onClick={() => setLocation("/shop")}
              className="flex items-center gap-2 mx-auto text-primary font-medium"
            >
              View All Products <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* About / Story */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold">Our Story</h2>
            <p className="mt-4 text-primary-foreground/80 leading-relaxed text-lg">
              Coral Catch was born from a deep love for aquatic life. We craft every batch of our fish food by hand using 100% organic, natural ingredients — no artificial additives, no shortcuts. Our fish are healthy, well-cared-for, and selected for their vibrancy. Our accessories are chosen for quality that lasts.
            </p>
            <p className="mt-4 text-primary-foreground/80 leading-relaxed">
              When you shop with us, you're not just buying a product — you're trusting us with the health and happiness of your fish. We take that seriously.
            </p>
            <button
              onClick={() => setLocation("/faq")}
              className="mt-8 inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-secondary/90 transition-colors"
            >
              Read Our FAQs <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
