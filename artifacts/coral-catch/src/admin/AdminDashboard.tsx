import { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const PIE_COLORS: Record<string, string> = {
  delivered: "#20c997",
  confirmed: "#3b82f6",
  shipped: "#a855f7",
  pending: "#f59e0b",
  cancelled: "#ef4444",
};

interface AnalyticsData {
  daily: { date: string; revenue: number; orders: number }[];
  monthly: { month: string; sort_key: string; revenue: number; orders: number }[];
  statusBreakdown: { status: string; count: number }[];
  topProducts: { name: string; revenue: number; units: number }[];
  cityBreakdown: { city: string; orders: number; revenue: number }[];
}

function formatINR(value: number) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${value.toFixed(0)}`;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs font-semibold text-gray-500 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-sm">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-600 capitalize">{p.name}:</span>
          <span className="font-semibold text-gray-800">
            {p.name === "revenue" ? formatINR(p.value) : p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

function StatCard({ label, value, sub, accent }: { label: string; value: string | number; sub?: string; accent: string }) {
  return (
    <div className={`rounded-xl p-5 border border-gray-100 bg-white shadow-sm`}>
      <div className={`text-2xl font-bold ${accent}`}>{value}</div>
      <div className="text-sm text-gray-500 mt-1 font-medium">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function AdminDashboard() {
  const [period, setPeriod] = useState<"30d" | "12m">("30d");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const { data, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });

  useEffect(() => {
    setAnalyticsLoading(true);
    fetch("/api/dashboard/analytics", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setAnalytics(d))
      .catch(() => {})
      .finally(() => setAnalyticsLoading(false));
  }, []);

  const chartData = period === "30d"
    ? (analytics?.daily ?? []).map((d) => ({ label: d.date.slice(5), revenue: d.revenue, orders: d.orders }))
    : (analytics?.monthly ?? []).map((d) => ({ label: d.month.slice(0, 3), revenue: d.revenue, orders: d.orders }));

  const statusData = (analytics?.statusBreakdown ?? []).map((s) => ({
    name: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    value: Number(s.count),
    color: PIE_COLORS[s.status] ?? "#94a3b8",
  }));

  const totalRevenue = data?.totalRevenue ?? 0;
  const avgOrder = (data?.totalOrders ?? 0) > 0 ? totalRevenue / (data?.totalOrders ?? 1) : 0;

  const stats = [
    { label: "Total Revenue", value: formatINR(totalRevenue), sub: "All time", accent: "text-[#20c997]" },
    { label: "Total Orders", value: data?.totalOrders ?? 0, sub: `${data?.pendingOrders ?? 0} pending`, accent: "text-[#1a3a5c]" },
    { label: "Avg. Order Value", value: formatINR(avgOrder), sub: "Per order", accent: "text-purple-600" },
    { label: "Total Customers", value: data?.totalCustomers ?? 0, sub: "Registered users", accent: "text-blue-600" },
    { label: "Products Live", value: data?.totalProducts ?? 0, sub: "In catalogue", accent: "text-teal-600" },
    { label: "Pending Returns", value: data?.pendingReturns ?? 0, sub: "Needs action", accent: "text-red-500" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-7">

        {/* Page title */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-400 mt-0.5 text-sm">Live overview of your Coral Catch store</p>
        </div>

        {/* KPI Cards */}
        {isLoading ? (
          <div className="grid grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl p-5 bg-gray-100 animate-pulse h-20" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>
        )}

        {/* Revenue & Orders Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-gray-900 text-base">Revenue & Orders</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {period === "30d" ? "Last 30 days" : "Last 12 months"}
              </p>
            </div>
            <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
              {(["30d", "12m"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    period === p
                      ? "bg-white text-[#1a3a5c] shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {p === "30d" ? "30 Days" : "12 Months"}
                </button>
              ))}
            </div>
          </div>

          {analyticsLoading ? (
            <div className="h-64 bg-gray-50 rounded-xl animate-pulse" />
          ) : chartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No data for this period</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20c997" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#20c997" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1a3a5c" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#1a3a5c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  interval={period === "30d" ? 4 : 0}
                />
                <YAxis
                  yAxisId="revenue"
                  orientation="left"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatINR}
                  width={55}
                />
                <YAxis
                  yAxisId="orders"
                  orientation="right"
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  yAxisId="revenue"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#20c997"
                  strokeWidth={2.5}
                  fill="url(#gradRevenue)"
                  dot={false}
                  activeDot={{ r: 5, fill: "#20c997", strokeWidth: 0 }}
                />
                <Area
                  yAxisId="orders"
                  type="monotone"
                  dataKey="orders"
                  stroke="#1a3a5c"
                  strokeWidth={2}
                  fill="url(#gradOrders)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#1a3a5c", strokeWidth: 0 }}
                  strokeDasharray="5 3"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}

          <div className="flex gap-6 mt-4 justify-center">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-6 h-0.5 bg-[#20c997] rounded inline-block" />
              Revenue (₹)
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-6 h-0.5 bg-[#1a3a5c] rounded inline-block border-dashed" style={{ borderTop: "2px dashed #1a3a5c", background: "none" }} />
              Orders
            </div>
          </div>
        </div>

        {/* Middle Row: Status + Top Products + Cities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Order Status Donut */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 text-base mb-1">Order Status</h3>
            <p className="text-xs text-gray-400 mb-4">Breakdown of all orders</p>
            {analyticsLoading ? (
              <div className="h-44 bg-gray-50 rounded-xl animate-pulse" />
            ) : statusData.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-gray-400 text-sm">No data</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {statusData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => [v, "Orders"]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-2">
                  {statusData.map((s) => (
                    <div key={s.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
                        <span className="text-gray-600">{s.name}</span>
                      </div>
                      <span className="font-semibold text-gray-800">{s.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 text-base mb-1">Top Products</h3>
            <p className="text-xs text-gray-400 mb-4">By revenue generated</p>
            {analyticsLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-8 bg-gray-50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {(analytics?.topProducts ?? []).map((p, i) => {
                  const maxRev = analytics?.topProducts[0]?.revenue ?? 1;
                  const pct = Math.round((p.revenue / maxRev) * 100);
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-700 truncate max-w-[160px]" title={p.name}>
                          <span className="text-gray-400 font-medium mr-1.5">#{i + 1}</span>
                          {p.name}
                        </span>
                        <span className="text-sm font-semibold text-gray-800 ml-2 shrink-0">
                          {formatINR(p.revenue)}
                        </span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: `hsl(${162 - i * 15}, 63%, ${40 + i * 5}%)`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                {(analytics?.topProducts ?? []).length === 0 && (
                  <div className="text-center text-gray-400 text-sm py-6">No data yet</div>
                )}
              </div>
            )}
          </div>

          {/* City Breakdown */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 text-base mb-1">Top Cities</h3>
            <p className="text-xs text-gray-400 mb-4">Orders by shipping city</p>
            {analyticsLoading ? (
              <div className="h-44 bg-gray-50 rounded-xl animate-pulse" />
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart
                    data={analytics?.cityBreakdown ?? []}
                    layout="vertical"
                    margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 10, fill: "#94a3b8" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="city"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      axisLine={false}
                      tickLine={false}
                      width={70}
                    />
                    <Tooltip
                      formatter={(v: number) => [v, "Orders"]}
                      contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                    />
                    <Bar dataKey="orders" fill="#1a3a5c" radius={[0, 4, 4, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              </>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Recent Orders</h3>
              <p className="text-xs text-gray-400 mt-0.5">Latest 10 orders placed</p>
            </div>
            <Link href="/admin/orders" className="text-sm text-[#20c997] hover:underline font-medium">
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
                    <th className="px-6 py-3 font-medium text-gray-400 text-xs uppercase tracking-wide">Order</th>
                    <th className="px-6 py-3 font-medium text-gray-400 text-xs uppercase tracking-wide">Customer</th>
                    <th className="px-6 py-3 font-medium text-gray-400 text-xs uppercase tracking-wide">Amount</th>
                    <th className="px-6 py-3 font-medium text-gray-400 text-xs uppercase tracking-wide">Status</th>
                    <th className="px-6 py-3 font-medium text-gray-400 text-xs uppercase tracking-wide">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(data?.recentOrders ?? []).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-3.5 font-semibold text-[#1a3a5c]">#{order.id}</td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-gray-800">{order.userName}</div>
                        <div className="text-gray-400 text-xs">{order.userEmail}</div>
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-gray-800">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                    </tr>
                  ))}
                  {(data?.recentOrders ?? []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-400">No orders yet</td>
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
