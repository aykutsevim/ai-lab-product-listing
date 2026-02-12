import apiClient from "./client";
import type {
  AIStatus,
  GenerateDescriptionRequest,
  GenerateDescriptionResponse,
  SuggestTagsRequest,
  SuggestTagsResponse,
} from "@/types";

export async function fetchAIStatus(): Promise<AIStatus> {
  const { data } = await apiClient.get<AIStatus>("/ai/status/");
  return data;
}

export async function generateDescription(
  payload: GenerateDescriptionRequest
): Promise<GenerateDescriptionResponse> {
  const { data } = await apiClient.post<GenerateDescriptionResponse>(
    "/ai/generate-description/",
    payload
  );
  return data;
}

export async function suggestTags(
  payload: SuggestTagsRequest
): Promise<SuggestTagsResponse> {
  const { data } = await apiClient.post<SuggestTagsResponse>(
    "/ai/suggest-tags/",
    payload
  );
  return data;
}
