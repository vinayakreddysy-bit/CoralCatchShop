import { useState } from "react";
import AdminLayout from "./AdminLayout";
import {
  useListOrders,
  getListOrdersQueryKey,
  useUpdateOrderStatus,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
type Status = typeof STATUSES[number];

const STATUS_COLORS: Record<Status, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: orders = [], isLoading } = useListOrders({
    query: { queryKey: getListOrdersQueryKey() },
  });

  const updateStatus = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      },
    },
  });

  const filtered = filterStatus === "all"
    ? orders
    : orders.filter((o) => o.status === filterStatus);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  function handleStatusChange(orderId: number, status: Status) {
    updateStatus.mutate({ id: orderId, data: { status } });
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
            <p className="text-gray-500 mt-1">{orders.length} total orders</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${filterStatus === "all" ? "bg-[#1a3a5c] text-white border-[#1a3a5c]" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"}`}
            >
              All
            </button>
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors capitalize ${filterStatus === s ? "bg-[#1a3a5c] text-white border-[#1a3a5c]" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-gray-400">Loading orders...</div>
          ) : sorted.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No orders found</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {sorted.map((order) => (
                <div key={order.id}>
                  <div
                    className="px-6 py-4 hover:bg-gray-50 cursor-pointer"
                    onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 text-sm font-bold text-[#1a3a5c]">#{order.id}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-800">{order.userName}</div>
                        <div className="text-xs text-gray-500">{order.userEmail} &middot; {new Date(order.createdAt).toLocaleDateString("en-IN")}</div>
                      </div>
                      <div className="font-semibold text-gray-800">₹{order.totalAmount.toLocaleString("en-IN")}</div>
                      <div className="w-40">
                        <select
                          value={order.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleStatusChange(order.id, e.target.value as Status)}
                          className="w-full text-sm border border-gray-300 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#20c997]"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status as Status]}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  {expandedId === order.id && (
                    <div className="px-6 pb-4 bg-gray-50 border-t border-gray-100">
                      <div className="grid grid-cols-2 gap-6 pt-4">
                        <div>
                          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Delivery Address</h4>
                          <div className="text-sm text-gray-700">
                            <div>{order.shippingAddress}</div>
                            <div>{order.shippingCity}, {order.shippingState} - {order.shippingPincode}</div>
                            <div className="mt-1 text-gray-500">Ph: {order.phoneNumber}</div>
                          </div>
                          {order.notes && (
                            <div className="mt-2 text-sm text-gray-500 italic">{order.notes}</div>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Items</h4>
                          <div className="space-y-1">
                            {(order.items as { productName: string; quantity: number; price: number; subtotal: number; selectedColor?: string }[]).map((item, i) => (
                              <div key={i} className="flex justify-between text-sm">
                                <span className="text-gray-700">
                                  {item.productName} x{item.quantity}
                                  {item.selectedColor && <span className="text-gray-400"> ({item.selectedColor})</span>}
                                </span>
                                <span className="font-medium">₹{item.subtotal.toLocaleString("en-IN")}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
