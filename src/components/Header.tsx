import Image from "next/image";
import EnquiryTriggerButton from "./EnquiryTriggerButton";
import MobileNav from "./MobileNav";

const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#our-approach", label: "Our Approach" },
  { href: "#who-we-help", label: "Who We Help" },
  { href: "#faqs", label: "FAQs" },
] as const;

export default function Header() {
  return (
    <header className="sticky top-0 z-40 brand-header bg-surface border-b border-outline">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 h-full flex items-center justify-between gap-6">
        <a
          href="#top"
          className="inline-flex items-center shrink-0"
          aria-label="Nexus DigiPro home"
        >
          <Image
            src="/assets/nexus-digipro-logo.webp"
            alt="Nexus DigiPro"
            width={900}
            height={300}
            preload
            sizes="(max-width: 1023px) 230px, 250px"
            className="brand-logo object-contain"
          />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link font-label text-label-lg font-bold text-on-surface hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <EnquiryTriggerButton className="primary-cta hidden lg:inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg font-bold hover:bg-primary-hover transition-colors shrink-0">
          <span>Request a strategy call</span>
        </EnquiryTriggerButton>

        <MobileNav navLinks={NAV_LINKS} />
      </div>
    </header>
  );
}
