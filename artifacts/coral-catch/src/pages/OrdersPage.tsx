import { useLocation } from "wouter";
import { Package, ChevronRight, ShoppingBag } from "lucide-react";
import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { data: orders, isLoading } = useListOrders({ query: { enabled: !!user, queryKey: getListOrdersQueryKey() } });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={64} className="mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold">Sign in to view your orders</h2>
          <Button onClick={() => setLocation("/login")} className="mt-6">Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-primary-foreground/70 mt-1">Track all your orders here</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (orders ?? []).length === 0 ? (
          <div className="text-center py-20">
            <Package size={64} className="mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-bold text-foreground">No orders yet</h3>
            <p className="text-muted-foreground mt-2">Your orders will appear here after you make a purchase.</p>
            <Button onClick={() => setLocation("/shop")} className="mt-6">Start Shopping</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {(orders ?? []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((order) => (
              <button
                key={order.id}
                data-testid={`card-order-${order.id}`}
                onClick={() => setLocation(`/orders/${order.id}`)}
                className="w-full bg-card border border-card-border rounded-xl p-5 text-left hover:shadow-md hover:border-primary/30 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-foreground">Order #{order.id}</span>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColors[order.status] ?? "bg-gray-100 text-gray-800"}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {(order.items as any[]).length} item{(order.items as any[]).length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-primary">₹{order.totalAmount.toFixed(2)}</span>
                    <ChevronRight size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
