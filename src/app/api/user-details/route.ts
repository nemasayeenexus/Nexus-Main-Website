import type { NextRequest } from "next/server";
import { EnquiryController } from "@/server/controllers/enquiry.controller";
import { EnquiryRepository } from "@/server/repositories/enquiry.repository";
import { EnquiryService } from "@/server/services/enquiry.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const controller = new EnquiryController(
  new EnquiryService(new EnquiryRepository())
);

export async function GET(req: NextRequest) {
  return controller.getUserDetails(req);
}
