/** Contracts for public banners and the Admin banners tag. */

//--------banners----//
/** Item inside GET /api/v1/banners. `url` is permanent when `expires_in` is null; otherwise it stops working after `expires_in` seconds. */
export interface BannerImage {
  id: string;
  priority: number;
  url: string;
  expires_in: number | null;
  content_type: string;
}

/** POST /api/v1/admin/banners (multipart/form-data) */
export interface CreateBannerRequest {
  file: Blob;
  priority: number;
}

/** PATCH /api/v1/admin/banners/{banner_id} */
export interface UpdateBannerRequest {
  priority: number;
}

/** Response of create and priority update. */
export interface BannerResponse {
  id: string;
  priority: number;
}
//-------end-banners----//
