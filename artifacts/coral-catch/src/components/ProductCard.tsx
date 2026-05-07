import { Link } from "wouter";
import { ShoppingCart, Star } from "lucide-react";
import { useAddToCart } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetCartQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  categoryName?: string | null;
  images: string[];
  colorOptions: string[];
  quantity: number;
  featured: boolean;
  averageRating?: number | null;
  reviewCount: number;
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const addToCart = useAddToCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast({ title: "Please sign in", description: "Sign in to add items to your cart." });
      return;
    }

    addToCart.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Added to cart", description: `${product.name} added to your cart.` });
        },
        onError: () => {
          toast({ title: "Error", description: "Could not add to cart. Please try again.", variant: "destructive" });
        },
      }
    );
  };

  const placeholderImage = `https://placehold.co/400x300/1a3a5c/20c997?text=${encodeURIComponent(product.name.split(' ')[0])}`;
  const imageUrl = product.images?.[0] || placeholderImage;

  return (
    <Link
      href={`/product/${product.id}`}
      data-testid={`card-product-${product.id}`}
      className="group block bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { (e.target as HTMLImageElement).src = placeholderImage; }}
        />
        {product.quantity === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-semibold text-sm bg-black/60 px-3 py-1 rounded">Out of Stock</span>
          </div>
        )}
        {product.featured && (
          <div className="absolute top-2 left-2 bg-secondary text-secondary-foreground text-xs font-semibold px-2 py-1 rounded">
            Featured
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {product.categoryName && (
          <span
            data-testid={`badge-category-${product.id}`}
            className="text-xs font-medium text-secondary uppercase tracking-wide"
          >
            {product.categoryName}
          </span>
        )}
        <h3
          data-testid={`text-product-name-${product.id}`}
          className="mt-1 font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors"
        >
          {product.name}
        </h3>

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={12}
                className={s <= Math.round(product.averageRating ?? 0) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
              />
            ))}
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <span
            data-testid={`text-price-${product.id}`}
            className="text-lg font-bold text-primary"
          >
            ₹{product.price.toFixed(2)}
          </span>
          <button
            data-testid={`button-add-cart-${product.id}`}
            onClick={handleAddToCart}
            disabled={product.quantity === 0 || addToCart.isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart size={14} />
            Add
          </button>
        </div>
      </div>
    </Link>
  );
}
