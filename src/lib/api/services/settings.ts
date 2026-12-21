import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PlatformSettings, UpdatePlatformSettingsRequest } from "@/lib/api/types/settings";

export const settingsApi = {
  //--------settings----//
  async get(signal?: AbortSignal): Promise<PlatformSettings> {
    return (await apiClient.get<PlatformSettings>(endpoints.settingsV1.admin, { signal })).data;
  },
  async update(input: UpdatePlatformSettingsRequest): Promise<PlatformSettings> {
    return (await apiClient.patch<PlatformSettings>(endpoints.settingsV1.admin, input)).data;
  },
  //-------end-settings----//
};
