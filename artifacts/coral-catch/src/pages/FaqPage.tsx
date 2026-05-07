import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useListFaqs } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function FaqPage() {
  const { data: faqs, isLoading } = useListFaqs();
  const [openId, setOpenId] = useState<number | null>(null);

  const toggle = (id: number) => setOpenId(openId === id ? null : id);

  // Group by category
  const grouped: Record<string, typeof faqs> = {};
  (faqs ?? []).forEach((faq) => {
    const cat = faq.category ?? "General";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat]!.push(faq);
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold">Frequently Asked Questions</h1>
          <p className="text-primary-foreground/70 mt-3 text-lg">
            Everything you need to know about Coral Catch
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <h2 className="text-lg font-bold text-primary mb-4 pb-2 border-b border-border">
                  {category}
                </h2>
                <div className="space-y-3">
                  {(items ?? []).map((faq) => (
                    <div
                      key={faq.id}
                      data-testid={`accordion-faq-${faq.id}`}
                      className="border border-border rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() => toggle(faq.id)}
                        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/50 transition-colors"
                      >
                        <span className="font-semibold text-foreground pr-4">{faq.question}</span>
                        {openId === faq.id ? (
                          <ChevronUp size={18} className="text-primary flex-shrink-0" />
                        ) : (
                          <ChevronDown size={18} className="text-muted-foreground flex-shrink-0" />
                        )}
                      </button>
                      {openId === faq.id && (
                        <div className="px-5 pb-4 border-t border-border bg-muted/20">
                          <p className="text-muted-foreground leading-relaxed pt-4">{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Contact */}
        <div className="mt-12 bg-primary text-primary-foreground rounded-2xl p-8 text-center">
          <h3 className="text-xl font-bold">Still have questions?</h3>
          <p className="text-primary-foreground/70 mt-2">
            Our team is happy to help. Reach out and we will get back to you.
          </p>
          <p className="mt-4 text-secondary font-semibold">support@coralcatch.in</p>
        </div>
      </div>
    </div>
  );
}
