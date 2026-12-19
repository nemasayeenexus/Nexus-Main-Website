const AUDIENCES = [
  {
    title: "Service businesses",
    description:
      "Attract more relevant enquiries for appointments, consultations or quotes.",
  },
  {
    title: "E-commerce brands",
    description:
      "Introduce products to new shoppers and make the next step toward purchase clear.",
  },
  {
    title: "Education and training businesses",
    description:
      "Explain your programme and encourage enquiries from prospective learners.",
  },
] as const;

export default function WhoWeHelp() {
  return (
    <section
      id="who-we-help"
      className="scroll-mt-24 py-16 lg:py-24 bg-background"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm font-bold text-on-surface-variant">
            Who we help
          </p>
          <h2 className="font-headline text-headline-lg font-bold text-on-background">
            What are you trying to grow?
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {AUDIENCES.map((item) => (
            <div
              key={item.title}
              className="audience-card h-full p-6 sm:p-8 rounded-xl bg-surface border border-outline/80 flex flex-col gap-3"
            >
              <h3 className="audience-card-title font-headline text-headline-sm font-bold text-on-surface leading-snug">
                {item.title}
              </h3>
              <p className="font-body text-body-md font-medium text-on-surface-variant leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
