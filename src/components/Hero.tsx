import Image from "next/image";
import EnquiryTriggerButton from "./EnquiryTriggerButton";

export default function Hero() {
  return (
    <section className="hero pt-10 pb-14 lg:pt-14 lg:pb-20">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="hero-copy lg:col-span-5 flex flex-col gap-5">
          <p className="inline-flex items-center gap-2 font-label text-label-sm font-bold text-on-background">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span>Digital marketing agency</span>
          </p>
          <h1 className="font-display text-display-lg font-bold text-on-background">
            Paid media, creative &amp;{" "}
            <span className="text-primary">video in sync.</span>
          </h1>
          <p className="font-body text-body-lg font-medium text-on-background text-pretty">
            We build campaigns where the targeting, ad creative and video shoot
            are planned together—so every click lands on a clear next step.
          </p>
          <div className="hero-actions flex flex-wrap items-center gap-3 pt-2">
            <EnquiryTriggerButton className="primary-cta inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg font-bold hover:bg-primary-hover transition-colors">
              <span>Request a strategy call</span>
            </EnquiryTriggerButton>
            <a
              href="#services"
              className="inline-flex items-center gap-2 min-h-[48px] px-3 py-2 rounded font-label text-label-lg font-bold text-on-background hover:text-primary transition-colors"
            >
              <span>Explore services</span>
              <span className="ui-icon text-title-md" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>

        <div className="hero-media lg:col-span-7 grid grid-cols-12 gap-3 lg:gap-4 items-stretch">
          <div className="hero-main col-span-7 relative rounded-xl overflow-hidden bg-surface border border-outline/60">
            <Image
              src="/assets/studio-shoot.webp"
              alt="Video director and lighting technician framing a shot in a daylight studio"
              width={627}
              height={627}
              preload
              fetchPriority="high"
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 58vw, 35vw"
              className="w-full hero-photo object-cover block"
            />
          </div>
          <div className="hero-side col-span-5 flex flex-col gap-3">
            <div className="rounded-xl overflow-hidden bg-surface border border-outline/60 flex-1">
              <Image
                src="/assets/creative-layouts.webp"
                alt="Printed ad layouts and storyboards"
                width={627}
                height={627}
                loading="lazy"
                sizes="(max-width: 639px) 40vw, (max-width: 1023px) 42vw, 25vw"
                className="w-full h-full object-cover block"
              />
            </div>
            <div className="rounded-xl bg-primary-container p-4 lg:p-6 flex flex-col justify-between gap-2">
              <p className="font-label text-label-sm font-bold text-primary">
                Full-funnel production
              </p>
              <p className="font-body text-body-md font-semibold text-on-primary-container">
                Strategy, ad concepts, video shoots and landing pages under one
                roof.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
