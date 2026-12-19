import Image from "next/image";
import EnquiryTriggerButton from "./EnquiryTriggerButton";

export default function Services() {
  return (
    <section
      id="services"
      className="scroll-mt-24 py-14 lg:py-20 border-t border-outline"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 flex flex-col gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-label text-label-sm font-bold text-on-surface-variant mb-2">
              Services
            </p>
            <h2 className="font-headline text-headline-lg font-bold text-on-background">
              Built around how campaigns ship
            </h2>
          </div>
          <p className="font-body text-body-lg font-medium text-on-background max-w-md">
            Start with paid media, creative, or video—or combine them into one
            coordinated launch.
          </p>
        </div>

        <div className="flex flex-col gap-8">
          <article className="service-card bg-surface rounded-xl border border-outline/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 service-photo-frame">
              <div className="service-photo-reveal">
                <Image
                  src="/assets/campaign-planning.webp"
                  alt="Marketer reviewing a campaign plan at a laptop"
                  width={627}
                  height={627}
                  loading="lazy"
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="service-photo-img w-full service-photo object-cover block"
                />
              </div>
            </div>
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col gap-4">
              <h3 className="font-headline text-headline-md font-bold text-on-surface">
                Performance Marketing
              </h3>
              <p className="font-body text-body-md font-medium text-on-surface">
                Run Google and Meta campaigns around a clear action, such as an
                enquiry or purchase. Use campaign data to refine audiences,
                messaging and spend.
              </p>
              <EnquiryTriggerButton
                service="Performance Marketing"
                className="service-cta inline-flex items-center gap-2 font-label text-label-lg font-bold text-primary hover:text-primary-hover w-fit transition-colors"
              >
                <span>Discuss paid campaigns</span>
                <span className="ui-icon text-title-md" aria-hidden="true">
                  →
                </span>
              </EnquiryTriggerButton>
            </div>
          </article>

          <article className="service-card bg-surface rounded-xl border border-outline/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col gap-4 order-2 lg:order-1">
              <h3 className="font-headline text-headline-md font-bold text-on-surface">
                Ad Creative &amp; Content
              </h3>
              <p className="font-body text-body-md font-medium text-on-surface">
                Develop messaging and visuals that make your offer easy to
                understand and give people a reason to click. Create variations
                you can test across campaigns.
              </p>
              <EnquiryTriggerButton
                service="Ad Creative & Content"
                className="service-cta inline-flex items-center gap-2 font-label text-label-lg font-bold text-primary hover:text-primary-hover w-fit transition-colors"
              >
                <span>Discuss ad creative</span>
                <span className="ui-icon text-title-md" aria-hidden="true">
                  →
                </span>
              </EnquiryTriggerButton>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 service-photo-frame">
              <div className="service-photo-reveal">
                <Image
                  src="/assets/creative-layouts.webp"
                  alt="Printed campaign layouts and color swatches on a desk"
                  width={627}
                  height={627}
                  loading="lazy"
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="service-photo-img w-full service-photo object-cover block"
                />
              </div>
            </div>
          </article>

          <article className="service-card bg-primary-container text-on-primary-container rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 service-photo-frame">
              <div className="service-photo-reveal">
                <Image
                  src="/assets/camera-detail.webp"
                  alt="Camera operator adjusting a cinema lens"
                  width={627}
                  height={627}
                  loading="lazy"
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="service-photo-img w-full service-photo object-cover block"
                />
              </div>
            </div>
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col gap-4">
              <h3 className="font-headline text-headline-md font-bold text-on-primary-container">
                Video Production &amp; Editing
              </h3>
              <p className="font-body text-body-md font-medium text-on-primary-container">
                Create video ads and short-form content with a clear opening, a
                focused message and a next step viewers can take.
              </p>
              <EnquiryTriggerButton
                service="Video Production & Editing"
                className="service-cta inline-flex items-center gap-2 font-label text-label-lg font-bold text-primary hover:text-primary-hover w-fit transition-colors"
              >
                <span>Discuss video production</span>
                <span className="ui-icon text-title-md" aria-hidden="true">
                  →
                </span>
              </EnquiryTriggerButton>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
