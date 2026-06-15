import type { Campaign, Gift, PaginatedResponse } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  const json = await res.json();

  if (
    !res.ok ||
    json.ok === false ||
    json.status === "failure" ||
    json.status === "invalid"
  ) {
    throw new Error(json.err || json.msg || "Something went wrong");
  }

  return json.data;
}

export async function getCampaigns(
  page = 1,
  pageSize = 50,
): Promise<PaginatedResponse<Campaign>> {
  return fetchApi<PaginatedResponse<Campaign>>(
    `/v1/rewards/campaigns?page=${page}&pageSize=${pageSize}`,
  );
}

export async function getCampaignById(id: string): Promise<Campaign> {
  return fetchApi<Campaign>(`/v1/rewards/campaigns/${id}`);
}

export async function getCampaignGifts(
  campaignId: string,
  page = 1,
  pageSize = 20,
): Promise<PaginatedResponse<Gift>> {
  return fetchApi<PaginatedResponse<Gift>>(
    `/v1/rewards/campaigns/${campaignId}/gifts?page=${page}&pageSize=${pageSize}`,
  );
}

export interface ParticipatePayload {
  code: string;
  name: string;
  mobile: string;
  email: string;
}

export async function participate(payload: ParticipatePayload): Promise<Gift> {
  return fetchApi<Gift>("/v1/rewards/participate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
