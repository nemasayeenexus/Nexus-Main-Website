import mongoose, { type ClientSession } from "mongoose";
import type { ServiceOption, TimelineOption } from "@/lib/types";
import Enquiry, { type IEnquiry } from "@/server/models/Enquiry";
import User, { type IUser } from "@/server/models/User";
import UtmCampaign, { type IUtmCampaign } from "@/server/models/UtmCampaign";

export class IdentityConflictError extends Error {
  constructor(
    message = "Email address and phone number are already associated with different profiles."
  ) {
    super(message);
    this.name = "IdentityConflictError";
  }
}

export interface UpsertUserInput {
  fullName: string;
  email: string;
  phone?: string;
  countryCode?: string;
  timezone: string;
  company?: string;
  website?: string;
}

export interface CreateEnquiryInput {
  service: ServiceOption;
  budget?: string;
  timeline?: TimelineOption;
  notes: string;
  companySnapshot?: string;
  websiteSnapshot?: string;
}

export interface CreateCampaignInput {
  route: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  platform?: string;
  gclid?: string;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
  matchtype?: string;
  network?: string;
  device?: string;
  keyword?: string;
  placement?: string;
  campaignid?: string;
  adgroupid?: string;
  clientIp?: string;
  userAgent?: string;
}

export interface UserDetailsFilter {
  start: Date;
  end: Date;
  service?: ServiceOption;
  page: number;
  limit: number;
}

export interface FlattenedEnquiryRecord {
  _id: string;
  userId?: string;
  enquiryId?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  timezone?: string;
  company?: string;
  website?: string;
  submissionCount?: number;
  lastSubmittedAt?: Date;
  status?: string;
  service?: ServiceOption;
  budget?: string;
  timeline?: TimelineOption;
  notes?: string;
  route?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  platform?: string;
  gclid?: string;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
  matchtype?: string;
  network?: string;
  device?: string;
  keyword?: string;
  placement?: string;
  campaignid?: string;
  adgroupid?: string;
  clientIp?: string;
  userAgent?: string;
  userCreatedAt?: Date;
  utmCreatedAt?: Date;
}

function isUnsupportedTransactionError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: number; message?: string };
  return (
    err.code === 20 ||
    (typeof err.message === "string" &&
      err.message.includes("Transaction numbers are only allowed on a replica set"))
  );
}

function isTransientWriteConflict(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    code?: number;
    codeName?: string;
    errorLabels?: string[];
    errorLabelSet?: Set<string>;
    hasErrorLabel?: (label: string) => boolean;
  };
  return (
    err.code === 112 ||
    err.codeName === "WriteConflict" ||
    err.errorLabels?.includes("TransientTransactionError") === true ||
    err.errorLabelSet?.has("TransientTransactionError") === true ||
    err.hasErrorLabel?.("TransientTransactionError") === true
  );
}

function isDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  return (error as { code?: number }).code === 11000;
}

async function runWithOptionalTransaction<T>(
  work: (session?: ClientSession) => Promise<T>
): Promise<T> {
  const maxAttempts = 15;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      try {
        const result = await work(session);
        await session.commitTransaction();
        return result;
      } catch (error) {
        if (session.inTransaction()) {
          await session.abortTransaction();
        }
        if (isUnsupportedTransactionError(error)) {
          return work(undefined);
        }
        if (isTransientWriteConflict(error) && attempt < maxAttempts) {
          const backoffMs =
            Math.min(150, attempt * 20) + Math.floor(Math.random() * 40);
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
          continue;
        }
        throw error;
      }
    } finally {
      await session.endSession();
    }
  }

  throw new Error("Transaction retry limit exceeded.");
}

function buildUserUpdateSet(userData: UpsertUserInput): Record<string, unknown> {
  const updateSet: Record<string, unknown> = {
    fullName: userData.fullName,
    timezone: userData.timezone,
    lastSubmittedAt: new Date(),
  };

  if (userData.countryCode !== undefined) {
    updateSet.countryCode = userData.countryCode;
  }
  if (userData.phone !== undefined) {
    updateSet.phone = userData.phone;
  }
  if (userData.company !== undefined) {
    updateSet.company = userData.company;
  }
  if (userData.website !== undefined) {
    updateSet.website = userData.website;
  }

  return updateSet;
}

export class EnquiryRepository {
  async findUsersByEmailOrPhone(
    email: string,
    phone?: string,
    session?: ClientSession
  ): Promise<IUser[]> {
    const filter = phone ? { $or: [{ email }, { phone }] } : { email };
    const query = User.find(filter);
    if (session) {
      query.session(session);
    }
    return query.exec();
  }

  private async createCampaignAndEnquiry(
    userId: mongoose.Types.ObjectId,
    enquiryData: CreateEnquiryInput,
    campaignData: CreateCampaignInput,
    session?: ClientSession
  ): Promise<{ campaign: IUtmCampaign; enquiry: IEnquiry }> {
    const opts = session ? { session } : {};
    const [campaign] = await UtmCampaign.create([{ ...campaignData, userId }], opts);

    try {
      const [enquiry] = await Enquiry.create(
        [{ ...enquiryData, userId, utmCampaignId: campaign._id }],
        opts
      );
      return { campaign, enquiry };
    } catch (error) {
      if (!session) {
        await UtmCampaign.deleteOne({ _id: campaign._id }).catch(() => undefined);
      }
      throw error;
    }
  }

  private async appendToExistingUser(
    existing: IUser,
    userData: UpsertUserInput,
    enquiryData: CreateEnquiryInput,
    campaignData: CreateCampaignInput,
    session?: ClientSession
  ): Promise<{
    user: IUser;
    enquiry: IEnquiry;
    campaign: IUtmCampaign;
    userStatus: "existing";
  }> {
    const opts = session ? { session } : {};
    const updatedUser = await User.findByIdAndUpdate(
      existing._id,
      {
        $set: buildUserUpdateSet(userData),
        $inc: { submissionCount: 1 },
      },
      { returnDocument: "after", ...opts }
    );

    const resolvedUser = updatedUser ?? existing;
    const { campaign, enquiry } = await this.createCampaignAndEnquiry(
      resolvedUser._id as mongoose.Types.ObjectId,
      enquiryData,
      campaignData,
      session
    );

    return {
      user: resolvedUser,
      enquiry,
      campaign,
      userStatus: "existing",
    };
  }

  async upsertEnquirySubmission(
    userData: UpsertUserInput,
    enquiryData: CreateEnquiryInput,
    campaignData: CreateCampaignInput
  ): Promise<{
    user: IUser;
    enquiry: IEnquiry;
    campaign: IUtmCampaign;
    userStatus: "new" | "existing";
  }> {
    try {
      return await runWithOptionalTransaction(async (session) => {
        const matches = await this.findUsersByEmailOrPhone(
          userData.email,
          userData.phone,
          session
        );

        if (matches.length > 1) {
          throw new IdentityConflictError();
        }

        if (matches.length === 1) {
          return this.appendToExistingUser(
            matches[0],
            userData,
            enquiryData,
            campaignData,
            session
          );
        }

        const opts = session ? { session } : {};
        const [createdUser] = await User.create(
          [{ ...userData, submissionCount: 1, lastSubmittedAt: new Date() }],
          opts
        );

        try {
          const { campaign, enquiry } = await this.createCampaignAndEnquiry(
            createdUser._id as mongoose.Types.ObjectId,
            enquiryData,
            campaignData,
            session
          );
          return {
            user: createdUser,
            enquiry,
            campaign,
            userStatus: "new" as const,
          };
        } catch (error) {
          if (!session) {
            await User.deleteOne({ _id: createdUser._id }).catch(() => undefined);
          }
          throw error;
        }
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        const matches = await this.findUsersByEmailOrPhone(
          userData.email,
          userData.phone
        );
        if (matches.length > 1) {
          throw new IdentityConflictError();
        }
        if (matches.length === 1) {
          const existing = matches[0];
          if (
            existing.email !== userData.email &&
            userData.phone &&
            existing.phone === userData.phone
          ) {
            throw new IdentityConflictError();
          }
          return this.appendToExistingUser(
            existing,
            userData,
            enquiryData,
            campaignData
          );
        }
      }
      throw error;
    }
  }

  async findEnquiriesPaginated(filter: UserDetailsFilter): Promise<{
    items: FlattenedEnquiryRecord[];
    total: number;
  }> {
    const skip = (filter.page - 1) * filter.limit;

    if (filter.service) {
      const servicePipeline: mongoose.PipelineStage[] = [
        {
          $match: {
            service: filter.service,
            createdAt: { $gte: filter.start, $lte: filter.end },
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            items: [
              { $skip: skip },
              { $limit: filter.limit },
              {
                $lookup: {
                  from: "utm_campaigns",
                  localField: "utmCampaignId",
                  foreignField: "_id",
                  as: "utmDoc",
                },
              },
              { $unwind: { path: "$utmDoc", preserveNullAndEmptyArrays: true } },
              {
                $lookup: {
                  from: "users",
                  localField: "userId",
                  foreignField: "_id",
                  as: "userDoc",
                },
              },
              { $unwind: { path: "$userDoc", preserveNullAndEmptyArrays: true } },
              {
                $addFields: {
                  userCreatedAt: "$userDoc.createdAt",
                  utmCreatedAt: { $ifNull: ["$utmDoc.createdAt", "$createdAt"] },
                  enquiryId: "$_id",
                },
              },
              {
                $replaceRoot: {
                  newRoot: {
                    $mergeObjects: ["$userDoc", "$$ROOT", "$utmDoc"],
                  },
                },
              },
              {
                $project: {
                  __v: 0,
                  updatedAt: 0,
                  createdAt: 0,
                  utmCampaignId: 0,
                  userDoc: 0,
                  utmDoc: 0,
                  companySnapshot: 0,
                  websiteSnapshot: 0,
                },
              },
            ],
          },
        },
      ];

      const [serviceResult] = await Enquiry.aggregate<{
        metadata: Array<{ total: number }>;
        items: FlattenedEnquiryRecord[];
      }>(servicePipeline);

      return {
        total: serviceResult?.metadata[0]?.total ?? 0,
        items: serviceResult?.items ?? [],
      };
    }

    const pipeline: mongoose.PipelineStage[] = [
      {
        $match: {
          createdAt: { $gte: filter.start, $lte: filter.end },
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          items: [
            { $skip: skip },
            { $limit: filter.limit },
            {
              $lookup: {
                from: "enquiries",
                localField: "_id",
                foreignField: "utmCampaignId",
                as: "enquiryDoc",
              },
            },
            { $unwind: { path: "$enquiryDoc", preserveNullAndEmptyArrays: true } },
            {
              $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "userDoc",
              },
            },
            { $unwind: { path: "$userDoc", preserveNullAndEmptyArrays: true } },
            {
              $addFields: {
                userCreatedAt: "$userDoc.createdAt",
                utmCreatedAt: "$createdAt",
                enquiryId: "$enquiryDoc._id",
              },
            },
            {
              $replaceRoot: {
                newRoot: {
                  $mergeObjects: ["$userDoc", "$enquiryDoc", "$$ROOT"],
                },
              },
            },
            {
              $project: {
                __v: 0,
                updatedAt: 0,
                createdAt: 0,
                utmCampaignId: 0,
                userDoc: 0,
                enquiryDoc: 0,
                companySnapshot: 0,
                websiteSnapshot: 0,
              },
            },
          ],
        },
      },
    ];

    const [facetResult] = await UtmCampaign.aggregate<{
      metadata: Array<{ total: number }>;
      items: FlattenedEnquiryRecord[];
    }>(pipeline);

    return {
      total: facetResult?.metadata[0]?.total ?? 0,
      items: facetResult?.items ?? [],
    };
  }
}
