import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-surface-dark text-on-surface-dark py-14">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-7 lg:px-10 flex flex-wrap items-center justify-between gap-6 footer-content">
        <div className="bg-surface rounded-md px-5 py-3 inline-block">
          <Image
            src="/assets/nexus-digipro-logo.webp"
            alt="Nexus DigiPro"
            width={900}
            height={300}
            loading="lazy"
            sizes="(max-width: 639px) 70vw, 300px"
            className="footer-logo object-contain"
          />
        </div>
        <p className="font-body text-body-sm font-semibold text-on-surface-dark">
          © 2026 Nexus DigiPro. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
