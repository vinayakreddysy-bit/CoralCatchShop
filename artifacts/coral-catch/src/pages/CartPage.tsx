import { useLocation, Link } from "wouter";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, RefreshCw } from "lucide-react";
import {
  useGetCart,
  useUpdateCartItem,
  useRemoveCartItem,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({ query: { enabled: !!user, queryKey: getGetCartQueryKey() } });
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const handleQuantityChange = (productId: number, newQty: number) => {
    if (newQty < 1) return;
    updateItem.mutate(
      { productId, data: { quantity: newQty } },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }),
        onError: () => toast({ title: "Error", description: "Could not update quantity.", variant: "destructive" }),
      }
    );
  };

  const handleRemove = (productId: number) => {
    removeItem.mutate(
      { productId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Removed", description: "Item removed from cart." });
        },
      }
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold text-foreground">Sign in to view your cart</h2>
          <Button onClick={() => setLocation("/login")} className="mt-6">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold text-foreground">Your cart is empty</h2>
          <p className="text-muted-foreground mt-2">Add some products to get started.</p>
          <Button onClick={() => setLocation("/shop")} className="mt-6">
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Your Cart</h1>
          <p className="text-primary-foreground/70 mt-1">{cart?.itemCount} item{(cart?.itemCount ?? 0) !== 1 ? "s" : ""}</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const placeholder = `https://placehold.co/80x80/1a3a5c/20c997?text=${encodeURIComponent(item.productName.split(' ')[0])}`;
              return (
                <div
                  key={item.productId}
                  data-testid={`card-cart-item-${item.productId}`}
                  className="flex gap-4 bg-card border border-card-border rounded-xl p-4"
                >
                  <img
                    src={item.productImage || placeholder}
                    alt={item.productName}
                    className="w-20 h-20 rounded-lg object-cover flex-shrink-0 bg-muted"
                    onError={(e) => { (e.target as HTMLImageElement).src = placeholder; }}
                  />
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.productId}`} className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2">
                      {item.productName}
                    </Link>
                    {item.selectedColor && (
                      <p className="text-sm text-muted-foreground mt-0.5">Option: {item.selectedColor}</p>
                    )}
                    <p className="text-sm text-muted-foreground">₹{item.price.toFixed(2)} each</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button
                          data-testid={`button-qty-decrease-${item.productId}`}
                          onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span data-testid={`text-qty-${item.productId}`} className="w-6 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          data-testid={`button-qty-increase-${item.productId}`}
                          onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span data-testid={`text-subtotal-${item.productId}`} className="font-bold text-foreground">
                          ₹{item.subtotal.toFixed(2)}
                        </span>
                        <button
                          data-testid={`button-remove-${item.productId}`}
                          onClick={() => handleRemove(item.productId)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <div className="bg-card border border-card-border rounded-xl p-6">
              <h2 className="font-bold text-lg text-foreground mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                {items.map((item) => (
                  <div key={item.productId} className="flex justify-between text-muted-foreground">
                    <span className="truncate pr-2">{item.productName} ×{item.quantity}</span>
                    <span className="flex-shrink-0">₹{item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border mt-4 pt-4 flex justify-between font-bold text-foreground text-lg">
                <span>Total</span>
                <span data-testid="text-cart-total">₹{cart?.total.toFixed(2)}</span>
              </div>
              <Button
                data-testid="button-checkout"
                onClick={() => setLocation("/checkout")}
                className="w-full mt-6 h-12 text-base font-semibold bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              >
                Proceed to Checkout <ArrowRight size={18} className="ml-2" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation("/shop")}
                className="w-full mt-3"
              >
                Continue Shopping
              </Button>
            </div>

            {/* Return / Exchange */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <RefreshCw size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-900 text-sm">Have a past order issue?</p>
                  <p className="text-amber-700 text-xs mt-1">
                    Raise a return or exchange request for a previous order.
                  </p>
                  <button
                    data-testid="link-returns"
                    onClick={() => setLocation("/returns")}
                    className="text-amber-700 font-medium text-sm hover:underline mt-2 flex items-center gap-1"
                  >
                    Raise Return / Exchange <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
