import { useState } from "react";
import AdminLayout from "./AdminLayout";
import {
  useListReturnRequests,
  getListReturnRequestsQueryKey,
  useUpdateReturnRequest,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function AdminReturns() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [reply, setReply] = useState("");
  const [actionStatus, setActionStatus] = useState<"approved" | "rejected">("approved");
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: returns = [], isLoading } = useListReturnRequests({
    query: { queryKey: getListReturnRequestsQueryKey() },
  });

  const updateReturn = useUpdateReturnRequest({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReturnRequestsQueryKey() });
        setSelectedId(null);
        setReply("");
      },
    },
  });

  const filtered = filterStatus === "all"
    ? returns
    : returns.filter((r) => r.status === filterStatus);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const selected = returns.find((r) => r.id === selectedId);

  function handleSubmit() {
    if (!selectedId) return;
    updateReturn.mutate({
      id: selectedId,
      data: { status: actionStatus, adminReply: reply },
    });
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Returns & Exchanges</h2>
            <p className="text-gray-500 mt-1">{returns.filter((r) => r.status === "pending").length} pending</p>
          </div>
          <div className="flex gap-2">
            {["all", "pending", "approved", "rejected"].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border capitalize transition-colors ${filterStatus === s ? "bg-[#1a3a5c] text-white border-[#1a3a5c]" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {isLoading ? (
              <div className="p-8 text-center text-gray-400">Loading...</div>
            ) : sorted.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No requests found</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {sorted.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => { setSelectedId(r.id); setReply(r.adminReply ?? ""); setActionStatus("approved"); }}
                    className={`px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors ${selectedId === r.id ? "bg-teal-50 border-l-4 border-[#20c997]" : ""}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-medium text-gray-800">
                        {r.userName} — Order #{r.orderId}
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status] ?? "bg-gray-100 text-gray-700"}`}>
                        {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mb-1">
                      {r.type.charAt(0).toUpperCase() + r.type.slice(1)} &middot; {new Date(r.createdAt).toLocaleDateString("en-IN")}
                    </div>
                    <div className="text-sm text-gray-600 line-clamp-2">{r.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selected ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <div>
                <h3 className="font-semibold text-gray-800 text-lg">
                  Request #{selected.id}
                </h3>
                <div className="text-sm text-gray-500 mt-0.5">
                  {selected.userName} &middot; {selected.userEmail}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex gap-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase w-20 shrink-0 pt-0.5">Type</span>
                  <span className="text-sm text-gray-700 capitalize">{selected.type}</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase w-20 shrink-0 pt-0.5">Order</span>
                  <span className="text-sm text-gray-700">#{selected.orderId}</span>
                </div>
                <div className="flex gap-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase w-20 shrink-0 pt-0.5">Reason</span>
                  <span className="text-sm text-gray-700">{selected.reason}</span>
                </div>
                {selected.adminReply && (
                  <div className="flex gap-3">
                    <span className="text-xs font-semibold text-gray-500 uppercase w-20 shrink-0 pt-0.5">Reply</span>
                    <span className="text-sm text-gray-700">{selected.adminReply}</span>
                  </div>
                )}
              </div>

              {selected.status === "pending" && (
                <div className="space-y-4 pt-2 border-t border-gray-100">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Reply to customer</label>
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={3}
                      placeholder="Explain the decision..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#20c997]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Decision</label>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setActionStatus("approved")}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${actionStatus === "approved" ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"}`}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setActionStatus("rejected")}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${actionStatus === "rejected" ? "bg-red-600 text-white border-red-600" : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"}`}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleSubmit}
                    disabled={!reply.trim() || updateReturn.isPending}
                    className="w-full py-2 bg-[#1a3a5c] text-white rounded-lg text-sm font-medium hover:bg-[#15304d] disabled:opacity-50 transition-colors"
                  >
                    {updateReturn.isPending ? "Submitting..." : "Submit Decision"}
                  </button>
                </div>
              )}

              {selected.status !== "pending" && (
                <div className="pt-2 border-t border-gray-100">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${STATUS_COLORS[selected.status]}`}>
                    {selected.status.charAt(0).toUpperCase() + selected.status.slice(1)} — no further action needed
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 flex items-center justify-center p-8 text-gray-400 text-sm">
              Select a request to review
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
