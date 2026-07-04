export interface CategoryBanner {
  id: string;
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
