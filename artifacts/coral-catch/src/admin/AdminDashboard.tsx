import AdminLayout from "./AdminLayout";
import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminDashboard() {
  const { data, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });

  const stats = [
    { label: "Total Orders", value: data?.totalOrders ?? 0, color: "bg-blue-50 text-blue-700" },
    { label: "Pending Orders", value: data?.pendingOrders ?? 0, color: "bg-yellow-50 text-yellow-700" },
    { label: "Total Revenue", value: data ? `₹${data.totalRevenue.toLocaleString("en-IN")}` : "—", color: "bg-green-50 text-green-700" },
    { label: "Total Customers", value: data?.totalCustomers ?? 0, color: "bg-purple-50 text-purple-700" },
    { label: "Total Products", value: data?.totalProducts ?? 0, color: "bg-teal-50 text-teal-700" },
    { label: "Pending Returns", value: data?.pendingReturns ?? 0, color: "bg-red-50 text-red-700" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-500 mt-1">Overview of your store</p>
        </div>

        {isLoading ? (
          <div className="text-gray-400">Loading stats...</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label} className={`rounded-xl p-6 ${s.color.split(" ")[0]} border border-gray-100`}>
                <div className={`text-3xl font-bold ${s.color.split(" ")[1]}`}>{s.value}</div>
                <div className="text-sm text-gray-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Recent Orders</h3>
            <Link href="/admin/orders" className="text-sm text-[#20c997] hover:underline">
              View all
            </Link>
          </div>
          {isLoading ? (
            <div className="p-6 text-gray-400">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-6 py-3 font-medium text-gray-500">Order ID</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Customer</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Amount</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Status</th>
                    <th className="px-6 py-3 font-medium text-gray-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(data?.recentOrders ?? []).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-[#1a3a5c]">
                        <Link href={`/admin/orders`} className="hover:underline">
                          #{order.id}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-800">{order.userName}</div>
                        <div className="text-gray-500 text-xs">{order.userEmail}</div>
                      </td>
                      <td className="px-6 py-4 font-medium">₹{order.totalAmount.toLocaleString("en-IN")}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                  {(data?.recentOrders ?? []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                        No orders yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
