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
      className="scroll-mt-24 py-14 lg:py-20 bg-surface-dark text-on-surface-dark"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 flex flex-col gap-5 sm:p-8 lg:p-10">
        <h2 className="font-headline text-headline-lg font-bold text-on-surface-dark">
          From first brief to better campaigns
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {STEPS.map((step) => (
            <li key={step.number} className="process-step flex flex-col gap-3">
              <span className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-label text-label-md font-bold flex items-center justify-center">
                {step.number}
              </span>
              <h3 className="font-headline text-headline-sm font-bold">
                {step.title}
              </h3>
              <p className="font-body text-body-md font-medium text-on-surface-dark">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
