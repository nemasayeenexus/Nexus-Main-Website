import type { EnquiryFormValues, EnquirySubmissionResult } from "./types";

/**
 * Isolated enquiry submission boundary.
 *
 * Currently runs in explicit demo-only mode until the Nexus DigiPro backend
 * endpoint, approved field mapping, authentication requirements, timeout policy,
 * and exact success/error response contract are confirmed.
 *
 * No network request is made, no personal data is logged or stored, and no
 * attribution fields are transmitted while in demo mode.
 */
export async function submitDemoEnquiry(
  _validatedValues: EnquiryFormValues
): Promise<EnquirySubmissionResult> {
  void _validatedValues;

  return {
    mode: "demo",
    ok: true,
    message: "Demo validation complete. No enquiry was sent or saved.",
  };
}
