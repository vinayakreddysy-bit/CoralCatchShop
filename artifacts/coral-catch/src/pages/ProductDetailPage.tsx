import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { ShoppingCart, Star, Minus, Plus, ChevronLeft, Send } from "lucide-react";
import {
  useGetProduct,
  useGetProductReviews,
  useGetRecommendedProducts,
  useAddToCart,
  useCreateReview,
  getGetCartQueryKey,
  getGetProductReviewsQueryKey,
  getGetProductQueryKey,
  getGetRecommendedProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id, 10);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) },
  });
  const { data: reviews } = useGetProductReviews(productId, {
    query: { enabled: !!productId, queryKey: getGetProductReviewsQueryKey(productId) },
  });
  const { data: recommended } = useGetRecommendedProducts(productId, {
    query: { enabled: !!productId, queryKey: getGetRecommendedProductsQueryKey(productId) },
  });

  const addToCart = useAddToCart();
  const createReview = useCreateReview();

  const handleAddToCart = () => {
    if (!user) {
      toast({ title: "Please sign in", description: "Sign in to add items to your cart." });
      setLocation("/login");
      return;
    }
    addToCart.mutate(
      { data: { productId, quantity, selectedColor: selectedColor || undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Added to cart", description: `${product?.name} added to cart.` });
        },
        onError: () => {
          toast({ title: "Error", description: "Could not add to cart.", variant: "destructive" });
        },
      }
    );
  };

  const handleBuyNow = () => {
    if (!user) {
      setLocation("/login");
      return;
    }
    addToCart.mutate(
      { data: { productId, quantity, selectedColor: selectedColor || undefined } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          setLocation("/checkout");
        },
      }
    );
  };

  const handleSubmitReview = () => {
    if (!user) {
      toast({ title: "Please sign in", description: "Sign in to leave a review." });
      setLocation("/login");
      return;
    }
    createReview.mutate(
      { id: productId, data: { rating: reviewRating, comment: reviewComment } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(productId) });
          queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(productId) });
          setReviewComment("");
          setReviewRating(5);
          toast({ title: "Review submitted", description: "Thank you for your feedback!" });
        },
        onError: () => {
          toast({ title: "Error", description: "Could not submit review.", variant: "destructive" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-foreground">Product not found</h2>
        <button onClick={() => setLocation("/shop")} className="mt-4 text-primary hover:underline">
          Back to Shop
        </button>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [`https://placehold.co/600x500/1a3a5c/20c997?text=${encodeURIComponent(product.name.split(' ')[0])}`];
  const avgRating = product.averageRating ?? 0;
  const placeholderImage = `https://placehold.co/600x500/1a3a5c/20c997?text=${encodeURIComponent(product.name.split(' ')[0])}`;

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <button
            onClick={() => setLocation("/shop")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft size={16} /> Back to Shop
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Product main */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
              <img
                src={images[selectedImage] || placeholderImage}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = placeholderImage; }}
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 mt-4">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-primary" : "border-border"}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = placeholderImage; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            {product.categoryName && (
              <span className="text-xs font-semibold uppercase tracking-widest text-secondary">
                {product.categoryName}
              </span>
            )}
            <h1 data-testid="text-product-name" className="text-3xl font-bold text-foreground mt-1 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {product.reviewCount > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={18}
                      className={s <= Math.round(avgRating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {avgRating.toFixed(1)} ({product.reviewCount} review{product.reviewCount !== 1 ? "s" : ""})
                </span>
              </div>
            )}

            <p data-testid="text-product-price" className="text-4xl font-bold text-primary mt-4">
              ₹{product.price.toFixed(2)}
            </p>

            {product.description && (
              <p className="mt-4 text-muted-foreground leading-relaxed">{product.description}</p>
            )}

            {/* Stock */}
            <div className={`mt-4 inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full ${product.quantity > 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
              <span className={`w-2 h-2 rounded-full ${product.quantity > 0 ? "bg-green-500" : "bg-red-500"}`} />
              {product.quantity > 0 ? `${product.quantity} in stock` : "Out of stock"}
            </div>

            {/* Color options */}
            {(product.colorOptions ?? []).length > 0 && (
              <div className="mt-6">
                <p className="text-sm font-semibold text-foreground mb-2">
                  {selectedColor ? `Selected: ${selectedColor}` : "Select Option"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(product.colorOptions ?? []).map((color) => (
                    <button
                      key={color}
                      data-testid={`button-color-${color}`}
                      onClick={() => setSelectedColor(color === selectedColor ? "" : color)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        selectedColor === color
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-foreground hover:border-primary"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mt-6">
              <p className="text-sm font-semibold text-foreground mb-2">Quantity</p>
              <div className="flex items-center gap-3">
                <button
                  data-testid="button-qty-decrease"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span data-testid="text-quantity" className="text-lg font-semibold w-8 text-center">{quantity}</span>
                <button
                  data-testid="button-qty-increase"
                  onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-8">
              <Button
                data-testid="button-buy-now"
                onClick={handleBuyNow}
                disabled={product.quantity === 0 || addToCart.isPending}
                className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground h-12 text-base font-semibold"
              >
                Buy Now
              </Button>
              <Button
                data-testid="button-add-to-cart"
                onClick={handleAddToCart}
                disabled={product.quantity === 0 || addToCart.isPending}
                variant="outline"
                className="flex-1 h-12 text-base font-semibold border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <ShoppingCart size={18} className="mr-2" />
                Add to Cart
              </Button>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16 border-t border-border pt-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Customer Reviews</h2>

          {/* Write review */}
          <div className="bg-muted/30 rounded-2xl p-6 mb-8">
            <h3 className="font-semibold text-foreground mb-4">Write a Review</h3>
            {user ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Your Rating</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} onClick={() => setReviewRating(s)} data-testid={`button-star-${s}`}>
                        <Star
                          size={28}
                          className={s <= reviewRating ? "fill-amber-400 text-amber-400" : "text-muted-foreground hover:text-amber-300 transition-colors"}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  data-testid="input-review-comment"
                  placeholder="Share your experience with this product..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                />
                <Button
                  data-testid="button-submit-review"
                  onClick={handleSubmitReview}
                  disabled={createReview.isPending}
                  className="flex items-center gap-2"
                >
                  <Send size={16} />
                  {createReview.isPending ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            ) : (
              <p className="text-muted-foreground">
                <button onClick={() => setLocation("/login")} className="text-primary font-medium hover:underline">
                  Sign in
                </button>{" "}
                to leave a review.
              </p>
            )}
          </div>

          {/* Reviews list */}
          {(reviews ?? []).length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Star size={40} className="mx-auto mb-3 opacity-30" />
              <p>No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {(reviews ?? []).map((review) => (
                <div key={review.id} data-testid={`card-review-${review.id}`} className="border-b border-border pb-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                        {review.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-sm">{review.userName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                        </p>
                      </div>
                    </div>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={14} className={s <= review.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"} />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-3 text-muted-foreground text-sm leading-relaxed">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended */}
        {(recommended ?? []).length > 0 && (
          <div className="mt-16 border-t border-border pt-12">
            <h2 className="text-2xl font-bold text-foreground mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {(recommended ?? []).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
