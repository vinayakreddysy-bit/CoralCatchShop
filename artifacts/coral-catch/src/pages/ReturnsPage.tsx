import { useState } from "react";
import { useLocation } from "wouter";
import { RefreshCw, ShoppingBag } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useListReturnRequests,
  useListOrders,
  useCreateReturnRequest,
  getListReturnRequestsQueryKey,
  getListOrdersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const returnSchema = z.object({
  orderId: z.string().min(1, "Please select an order"),
  type: z.enum(["return", "exchange"], { required_error: "Please select a type" }),
  reason: z.string().min(20, "Please provide more detail (at least 20 characters)"),
});

type ReturnFormData = z.infer<typeof returnSchema>;

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function ReturnsPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data: orders } = useListOrders({ query: { enabled: !!user, queryKey: getListOrdersQueryKey() } });
  const { data: returns, isLoading } = useListReturnRequests({ query: { enabled: !!user, queryKey: getListReturnRequestsQueryKey() } });
  const createReturn = useCreateReturnRequest();

  const form = useForm<ReturnFormData>({
    resolver: zodResolver(returnSchema),
    defaultValues: { orderId: "", type: undefined, reason: "" },
  });

  const onSubmit = (data: ReturnFormData) => {
    createReturn.mutate(
      { data: { orderId: parseInt(data.orderId), type: data.type, reason: data.reason } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListReturnRequestsQueryKey() });
          form.reset();
          setShowForm(false);
          toast({ title: "Request submitted", description: "We will review your request and respond shortly." });
        },
        onError: (err: any) => {
          toast({ title: "Error", description: err?.data?.error ?? "Could not submit request.", variant: "destructive" });
        },
      }
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw size={64} className="mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold">Sign in to view returns</h2>
          <Button onClick={() => setLocation("/login")} className="mt-6">Sign In</Button>
        </div>
      </div>
    );
  }

  const deliveredOrders = (orders ?? []).filter((o) => ["delivered", "shipped", "confirmed"].includes(o.status));

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">Return / Exchange</h1>
          <p className="text-primary-foreground/70 mt-1">Raise a request and we will review it promptly</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Policy notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-blue-800">
          <p className="font-semibold mb-2">Our Return & Exchange Policy:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Dead fish on arrival — we replace without question (with photo evidence).</li>
            <li>Damaged accessories — we replace immediately, no questions asked.</li>
            <li>Returns due to change of mind or wrong orders for live fish cannot be accepted.</li>
            <li>Please submit your request with a clear reason within 24 hours of delivery.</li>
          </ul>
        </div>

        {/* Raise new request */}
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
          <button
            data-testid="button-toggle-return-form"
            onClick={() => setShowForm(!showForm)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors"
          >
            <span className="font-semibold text-foreground flex items-center gap-2">
              <RefreshCw size={18} className="text-primary" />
              Raise a New Return / Exchange Request
            </span>
            <span className="text-muted-foreground text-sm">{showForm ? "Cancel" : "Click to open"}</span>
          </button>

          {showForm && (
            <div className="px-6 pb-6 border-t border-border pt-5">
              {deliveredOrders.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  You don't have any eligible orders for returns yet.{" "}
                  <button onClick={() => setLocation("/orders")} className="text-primary hover:underline">
                    View Orders
                  </button>
                </p>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="orderId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Select Order</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-order">
                                  <SelectValue placeholder="Choose an order..." />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {deliveredOrders.map((o) => (
                                  <SelectItem key={o.id} value={String(o.id)}>
                                    Order #{o.id} — ₹{o.totalAmount.toFixed(2)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Request Type</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-return-type">
                                  <SelectValue placeholder="Return or Exchange?" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="return">Return</SelectItem>
                                <SelectItem value="exchange">Exchange</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="reason"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reason for Request</FormLabel>
                          <FormControl>
                            <Textarea
                              data-testid="input-return-reason"
                              placeholder="Describe the issue in detail. E.g. 'The fish arrived dead', 'The filter was cracked', etc."
                              rows={4}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      data-testid="button-submit-return"
                      type="submit"
                      disabled={createReturn.isPending}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {createReturn.isPending ? "Submitting..." : "Submit Request"}
                    </Button>
                  </form>
                </Form>
              )}
            </div>
          )}
        </div>

        {/* Past requests */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Your Requests</h2>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
            </div>
          ) : (returns ?? []).length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-xl">
              <RefreshCw size={40} className="mx-auto mb-3 opacity-30" />
              <p>No return requests yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {(returns ?? []).map((r) => (
                <div key={r.id} data-testid={`card-return-${r.id}`} className="bg-card border border-card-border rounded-xl p-5">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">Request #{r.id}</span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColors[r.status] ?? "bg-gray-100 text-gray-800"}`}>
                          {r.status}
                        </span>
                        <span className="text-xs border border-border rounded-full px-2.5 py-1 capitalize text-muted-foreground">
                          {r.type}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">Order #{r.orderId}</p>
                      <p className="text-sm text-foreground mt-2">{r.reason}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}
                    </p>
                  </div>
                  {r.adminReply && (
                    <div className={`mt-3 p-3 rounded-lg text-sm border ${r.status === "approved" ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}`}>
                      <span className="font-semibold">Our Response: </span>
                      {r.adminReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
