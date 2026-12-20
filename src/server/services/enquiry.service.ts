import type { ServiceOption } from "@/lib/types";
import type {
  CreateCampaignInput,
  CreateEnquiryInput,
  EnquiryRepository,
  FlattenedEnquiryRecord,
  UpsertUserInput,
} from "@/server/repositories/enquiry.repository";
import { logger } from "@/server/utils/logger";
import { getDateRangeBounds } from "@/server/utils/timezone";
import type {
  NormalizedSignupInput,
  UserDetailsQueryInput,
} from "@/server/validators/enquiry.validator";

export interface SubmitEnquiryResult {
  ignored: boolean;
  userStatus?: "new" | "existing";
  userId?: string;
  enquiryId?: string;
  utmCampaignId?: string;
}

export interface PaginatedUserDetailsResult {
  items: FlattenedEnquiryRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  filters: {
    range: UserDetailsQueryInput["range"];
    timezone: string;
    startDate: string;
    endDate: string;
    service?: ServiceOption;
  };
}

export class EnquiryService {
  constructor(private readonly repository: EnquiryRepository) {}

  async submitEnquiry(
    data: NormalizedSignupInput,
    clientIp?: string,
    userAgent?: string
  ): Promise<SubmitEnquiryResult> {
    if (data.honeypotTriggered) {
      logger.info("Honeypot triggered; skipping enquiry persistence");
      return { ignored: true };
    }

    const userData: UpsertUserInput = {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      countryCode: data.countryCode,
      timezone: data.timezone,
      company: data.company,
      website: data.website,
    };

    const enquiryData: CreateEnquiryInput = {
      service: data.service,
      budget: data.budget,
      timeline: data.timeline,
      notes: data.notes,
      companySnapshot: data.company,
      websiteSnapshot: data.website,
    };

    const campaignData: CreateCampaignInput = {
      route: data.route,
      utm_source: data.utm.utm_source,
      utm_medium: data.utm.utm_medium,
      utm_campaign: data.utm.utm_campaign,
      utm_content: data.utm.utm_content,
      utm_term: data.utm.utm_term,
      platform: data.utm.platform,
      gclid: data.utm.gclid,
      fbclid: data.utm.fbclid,
      fbp: data.utm.fbp,
      fbc: data.utm.fbc,
      matchtype: data.utm.matchtype,
      network: data.utm.network,
      device: data.utm.device,
      keyword: data.utm.keyword,
      placement: data.utm.placement,
      campaignid: data.utm.campaignid,
      adgroupid: data.utm.adgroupid,
      clientIp,
      userAgent,
    };

    const result = await this.repository.upsertEnquirySubmission(
      userData,
      enquiryData,
      campaignData
    );

    logger.info(
      {
        userStatus: result.userStatus,
        service: data.service,
        enquiryId: String(result.enquiry._id),
      },
      "Nexus DigiPro enquiry persisted"
    );

    return {
      ignored: false,
      userStatus: result.userStatus,
      userId: String(result.user._id),
      enquiryId: String(result.enquiry._id),
      utmCampaignId: String(result.campaign._id),
    };
  }

  async getUserDetails(
    query: UserDetailsQueryInput
  ): Promise<PaginatedUserDetailsResult> {
    const { start, end } = getDateRangeBounds(
      query.range,
      query.startDate,
      query.endDate,
      query.timezone
    );

    logger.info(
      {
        range: query.range,
        timezone: query.timezone,
        service: query.service,
        start: start.toISOString(),
        end: end.toISOString(),
      },
      "Fetching Nexus DigiPro enquiry details"
    );

    const { items, total } = await this.repository.findEnquiriesPaginated({
      start,
      end,
      service: query.service,
      page: query.page,
      limit: query.limit,
    });

    return {
      items,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
      },
      filters: {
        range: query.range,
        timezone: query.timezone,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        ...(query.service ? { service: query.service } : {}),
      },
    };
  }
}
