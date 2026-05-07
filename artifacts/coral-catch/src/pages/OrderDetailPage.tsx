import { useParams, useLocation } from "wouter";
import { ChevronLeft, Package } from "lucide-react";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const statusSteps = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const orderId = parseInt(id, 10);
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { enabled: !!user && !!orderId, queryKey: getGetOrderQueryKey(orderId) },
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Button onClick={() => setLocation("/login")}>Sign In</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <Package size={64} className="mx-auto text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold">Order not found</h2>
        <Button onClick={() => setLocation("/orders")} className="mt-6">My Orders</Button>
      </div>
    );
  }

  const currentStep = statusSteps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => setLocation("/orders")}
            className="flex items-center gap-1 text-primary-foreground/70 hover:text-primary-foreground text-sm mb-3 transition-colors"
          >
            <ChevronLeft size={16} /> Back to Orders
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Order #{order.id}</h1>
              <p className="text-primary-foreground/70 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
            <span className={`text-sm font-semibold px-3 py-1.5 rounded-full border capitalize ${statusColors[order.status] ?? "bg-gray-100 text-gray-800 border-gray-200"}`}>
              {order.status}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Progress tracker */}
        {order.status !== "cancelled" && (
          <div className="bg-card border border-card-border rounded-2xl p-6">
            <h2 className="font-semibold text-foreground mb-5">Order Status</h2>
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 right-0 top-4 h-0.5 bg-border z-0">
                <div
                  className="h-full bg-secondary transition-all"
                  style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                />
              </div>
              {statusSteps.map((step, i) => (
                <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                    i <= currentStep ? "bg-secondary border-secondary" : "bg-background border-border"
                  }`}>
                    {i < currentStep ? (
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <div className={`w-2.5 h-2.5 rounded-full ${i === currentStep ? "bg-secondary" : "bg-border"}`} />
                    )}
                  </div>
                  <span className={`text-xs font-medium capitalize ${i <= currentStep ? "text-foreground" : "text-muted-foreground"}`}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-4">Items Ordered</h2>
          <div className="space-y-4">
            {(order.items as any[]).map((item: any, i: number) => {
              const placeholder = `https://placehold.co/48x48/1a3a5c/20c997?text=${encodeURIComponent(item.productName.charAt(0))}`;
              return (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-sm font-semibold text-muted-foreground">
                      {item.productName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity} × ₹{item.price.toFixed(2)}</p>
                      {item.selectedColor && <p className="text-xs text-muted-foreground">Option: {item.selectedColor}</p>}
                    </div>
                  </div>
                  <span className="font-semibold text-foreground">₹{item.subtotal.toFixed(2)}</span>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border mt-4 pt-4 flex justify-between font-bold text-foreground">
            <span>Total</span>
            <span>₹{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Delivery details */}
        <div className="bg-card border border-card-border rounded-2xl p-6">
          <h2 className="font-semibold text-foreground mb-4">Delivery Details</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Address</p>
              <p className="font-medium text-foreground mt-1">{order.shippingAddress}</p>
            </div>
            <div>
              <p className="text-muted-foreground">City</p>
              <p className="font-medium text-foreground mt-1">{order.shippingCity}</p>
            </div>
            <div>
              <p className="text-muted-foreground">State</p>
              <p className="font-medium text-foreground mt-1">{order.shippingState}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Pincode</p>
              <p className="font-medium text-foreground mt-1">{order.shippingPincode}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Phone</p>
              <p className="font-medium text-foreground mt-1">{order.phoneNumber}</p>
            </div>
            {order.notes && (
              <div className="col-span-2">
                <p className="text-muted-foreground">Notes</p>
                <p className="font-medium text-foreground mt-1">{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={() => setLocation("/returns")}
            variant="outline"
            className="flex-1"
            data-testid="button-raise-return"
          >
            Raise Return / Exchange
          </Button>
          <Button
            onClick={() => setLocation("/shop")}
            className="flex-1"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
}
