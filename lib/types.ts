export interface Product {
  _id: string;
  name: string;
  thumbUrl: string;
  link: string;
  sellingPrice: number;
  totalCount: number;
  availableCount: number;
  probability: number;
}

export interface Campaign {
  _id: string;
  name: string;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  isDeleted: boolean;
  products: Product[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductSnapshot {
  name: string;
  thumbUrl: string;
  link: string;
  sellingPrice: number;
}

export interface Gift {
  _id: string;
  campaignId: string;
  codeId: string;
  code: string;
  participantName: string;
  participantMobile: string;
  participantEmail: string;
  won: boolean;
  productIndex: number | null;
  productSnapshot: ProductSnapshot | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  status: 'success' | 'failure' | 'invalid';
  data?: T;
  msg?: string;
}

export type CampaignStatus = 'active' | 'upcoming' | 'ended';

export function getCampaignStatus(campaign: Campaign): CampaignStatus {
  const now = new Date();
  const from = new Date(campaign.validFrom);
  const until = new Date(campaign.validUntil);

  if (!campaign.isActive || campaign.isDeleted) return 'ended';
  if (now < from) return 'upcoming';
  if (now > until) return 'ended';
  return 'active';
}
