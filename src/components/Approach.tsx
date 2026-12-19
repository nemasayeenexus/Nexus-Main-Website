const STEPS = [
  {
    number: "01",
    title: "Discover",
    description:
      "Review your offer, audience, current marketing and the action you want visitors to take.",
  },
  {
    number: "02",
    title: "Plan",
    description:
      "Choose the channels, build the campaign message and decide what to measure.",
  },
  {
    number: "03",
    title: "Launch",
    description:
      "Prepare creative, check conversion tracking and put the campaign live.",
  },
  {
    number: "04",
    title: "Improve",
    description:
      "Review the response and use what you learn to guide changes to targeting, creative or the landing page.",
  },
] as const;

export default function Approach() {
  return (
    <section
      id="our-approach"
      className="scroll-mt-24 py-16 lg:py-24 bg-surface-dark text-on-surface-dark"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 flex flex-col gap-10 lg:gap-12">
        <h2 className="font-headline text-headline-lg font-bold text-on-surface-dark">
          From first brief to better campaigns
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          {STEPS.map((step) => (
            <li key={step.number} className="process-step">
              <div className="process-step-card h-full rounded-xl border border-white/10 bg-white/[0.03] p-6 lg:p-7 flex flex-col gap-4">
                <span className="process-step-badge w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-label text-label-md font-bold flex items-center justify-center shrink-0">
                  {step.number}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline text-headline-sm font-bold text-on-surface-dark">
                    {step.title}
                  </h3>
                  <p className="font-body text-body-md font-medium text-on-surface-dark/90 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
