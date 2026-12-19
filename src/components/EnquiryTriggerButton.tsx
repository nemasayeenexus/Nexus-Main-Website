"use client";

import type { ReactNode } from "react";
import { useEnquiryModal } from "./EnquiryProvider";

interface EnquiryTriggerButtonProps {
  service?: string;
  className?: string;
  children: ReactNode;
}

export default function EnquiryTriggerButton({
  service,
  className,
  children,
}: EnquiryTriggerButtonProps) {
  const { openEnquiry } = useEnquiryModal();

  return (
    <button
      type="button"
      data-open-enquiry=""
      data-service={service}
      className={className}
      onClick={(event) =>
        openEnquiry({
          service,
          opener: event.currentTarget,
        })
      }
    >
      {children}
    </button>
  );
}
