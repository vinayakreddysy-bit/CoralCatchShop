import { useState } from "react";
import AdminLayout from "./AdminLayout";
import {
  useListFaqs,
  getListFaqsQueryKey,
  useCreateFaq,
  useUpdateFaq,
  useDeleteFaq,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface FaqForm {
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
}

const EMPTY_FORM: FaqForm = { question: "", answer: "", category: "", sortOrder: 0 };

export default function AdminFaqs() {
  const queryClient = useQueryClient();
  const [editId, setEditId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FaqForm>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: faqs = [], isLoading } = useListFaqs({
    query: { queryKey: getListFaqsQueryKey() },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListFaqsQueryKey() });

  const createFaq = useCreateFaq({ mutation: { onSuccess: () => { invalidate(); resetForm(); } } });
  const updateFaq = useUpdateFaq({ mutation: { onSuccess: () => { invalidate(); resetForm(); } } });
  const deleteFaq = useDeleteFaq({ mutation: { onSuccess: () => { invalidate(); setDeleteId(null); } } });

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setShowForm(false);
  }

  function handleEdit(faq: typeof faqs[0]) {
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category ?? "",
      sortOrder: faq.sortOrder,
    });
    setEditId(faq.id);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      question: form.question,
      answer: form.answer,
      category: form.category || undefined,
      sortOrder: form.sortOrder,
    };
    if (editId !== null) {
      updateFaq.mutate({ id: editId, data: payload });
    } else {
      createFaq.mutate({ data: payload });
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">FAQs</h2>
            <p className="text-gray-500 mt-1">{faqs.length} questions</p>
          </div>
          <button
            onClick={() => { setShowForm(true); setEditId(null); setForm(EMPTY_FORM); }}
            className="px-4 py-2 bg-[#1a3a5c] text-white rounded-lg text-sm font-medium hover:bg-[#15304d] transition-colors"
          >
            Add FAQ
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-800 mb-4">{editId ? "Edit FAQ" : "New FAQ"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Delivery, Returns..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#20c997]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#20c997]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#20c997]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                <textarea
                  required
                  rows={3}
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#20c997]"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={createFaq.isPending || updateFaq.isPending}
                  className="px-5 py-2 bg-[#1a3a5c] text-white rounded-lg text-sm font-medium hover:bg-[#15304d] disabled:opacity-50 transition-colors"
                >
                  {createFaq.isPending || updateFaq.isPending ? "Saving..." : editId ? "Update" : "Create"}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-gray-400">Loading FAQs...</div>
          ) : faqs.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No FAQs yet</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-6 py-3 font-medium text-gray-500">Order</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Category</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Question</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Answer</th>
                  <th className="px-6 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {faqs.map((faq) => (
                  <tr key={faq.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-400">{faq.sortOrder}</td>
                    <td className="px-6 py-4">
                      {faq.category ? (
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                          {faq.category}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-800 max-w-xs">
                      <div className="line-clamp-2">{faq.question}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs">
                      <div className="line-clamp-2">{faq.answer}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(faq)}
                          className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                        >
                          Edit
                        </button>
                        {deleteId === faq.id ? (
                          <div className="flex gap-1">
                            <button
                              onClick={() => deleteFaq.mutate({ id: faq.id })}
                              className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteId(null)}
                              className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteId(faq.id)}
                            className="px-3 py-1.5 text-xs border border-red-200 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
