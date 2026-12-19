import EnquiryForm from "./EnquiryForm";

export default function EnquirySection() {
  return (
    <section
      id="enquiry"
      className="scroll-mt-24 py-14 lg:py-20 bg-primary-container text-on-primary-container"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:p-8 lg:p-10 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <p className="font-label text-label-sm font-bold text-primary">
            Get started
          </p>
          <h2 className="font-headline text-headline-lg font-bold text-on-primary-container">
            Tell us what you want your marketing to do
          </h2>
          <p className="font-body text-body-lg font-medium text-on-primary-container">
            Share a little about your business, your current campaigns, budget
            range and timeline so we can prepare for your strategy call.
          </p>
          <div className="pt-4 flex flex-col gap-3">
            <div className="flex items-center gap-3 font-body text-body-md font-semibold text-on-primary-container">
              <span className="ui-icon text-primary" aria-hidden="true">
                ✓
              </span>
              <span>Paid media, ad creative &amp; video aligned in one plan</span>
            </div>
            <div className="flex items-center gap-3 font-body text-body-md font-semibold text-on-primary-container">
              <span className="ui-icon text-primary" aria-hidden="true">
                ✓
              </span>
              <span>Clear next steps tailored to your offer and audience</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-surface text-on-surface rounded-xl border border-outline/80 shadow-lg p-5 sm:p-8">
          <h3 className="font-headline text-headline-md font-bold mb-6">
            Request a strategy call
          </h3>
          <EnquiryForm variant="inline" />
        </div>
      </div>
    </section>
  );
}
