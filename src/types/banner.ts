export interface CategoryBanner {
  id: string;
  business_id?: string | null;
  category_name: string;
  image_url: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface PublicCategoryBanner {
  category_name: string;
  image_url: string;
  description: string;
}

export interface CategoryBannerMeta {
  imageUrl: string;
  description: string;
}
