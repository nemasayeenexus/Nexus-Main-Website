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
      className="scroll-mt-24 border-t border-outline py-16 lg:py-24"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-5 lg:pt-2">
          <h2 className="font-headline text-headline-lg font-bold text-on-background max-w-[14ch] mx-auto lg:mx-0">
            Questions before we talk?
          </h2>
        </div>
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
