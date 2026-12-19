const FAQS = [
  {
    question: "Can I enquire about a single service?",
    answer:
      "Yes. Choose paid campaigns, ad creative or video production in the enquiry form.",
  },
  {
    question: "What happens on a strategy call?",
    answer:
      "We’ll discuss your offer, audience, current campaigns and what you’d like to improve.",
  },
  {
    question: "Can we use our existing creative or website?",
    answer:
      "Share what you use today so we can discuss what fits the campaign and what may need updating.",
  },
  {
    question: "How should I plan my campaign budget?",
    answer:
      "Budget depends on the channels, creative requirements and goals. Share your range in the enquiry if you have one.",
  },
] as const;

export default function FaqSection() {
  return (
    <section
      id="faqs"
      className="scroll-mt-24 border-t border-outline py-14 lg:py-20"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <h2 className="lg:col-span-5 font-headline text-headline-lg font-bold">
          Questions before we talk?
        </h2>
        <div className="lg:col-span-7">
          {FAQS.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
