import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { Search, SlidersHorizontal } from "lucide-react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

export default function ShopPage() {
  const { category } = useParams<{ category?: string }>();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | undefined>(category);

  const { data: categories } = useListCategories();

  useEffect(() => {
    setActiveCategory(category);
  }, [category]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: products, isLoading } = useListProducts(
    {
      category: activeCategory,
      search: debouncedSearch || undefined,
    },
    {
      query: {
        queryKey: ["products", activeCategory, debouncedSearch],
      },
    }
  );

  const categoryTabs = [
    { slug: undefined, label: "All Products" },
    { slug: "premium-food", label: "Premium Food" },
    { slug: "fishes", label: "Fishes" },
    { slug: "accessories", label: "Accessories" },
  ];

  const currentCategoryName = categoryTabs.find((c) => c.slug === activeCategory)?.label ?? "All Products";

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div className="bg-primary text-primary-foreground py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">{currentCategoryName}</h1>
          <p className="text-primary-foreground/70 mt-1">
            {(products ?? []).length} product{(products ?? []).length !== 1 ? "s" : ""} available
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Category tabs */}
          <div className="flex gap-2 flex-wrap">
            {categoryTabs.map((tab) => (
              <button
                key={tab.slug ?? "all"}
                data-testid={`tab-category-${tab.slug ?? "all"}`}
                onClick={() => setActiveCategory(tab.slug)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                  activeCategory === tab.slug
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-white text-foreground border-border hover:border-primary hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative sm:ml-auto">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              data-testid="input-search-products"
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-full sm:w-64"
            />
          </div>
        </div>

        {/* Products grid */}
        {isLoading ? (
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
        ) : (products ?? []).length === 0 ? (
          <div className="text-center py-20">
            <SlidersHorizontal size={48} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground">No products found</h3>
            <p className="text-muted-foreground mt-2">
              {debouncedSearch ? `No results for "${debouncedSearch}"` : "No products in this category yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {(products ?? []).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
