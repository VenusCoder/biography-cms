export interface SeoMeta {
  title: string;
  keywords: string;
  description: string;
}

export interface Person {
  _id: string;
  name: string;
  slug: string;
  avatar: string;
  banner: string;
  summary: string;
  birthDate?: string;
  deathDate?: string;
  gender: 'male' | 'female' | '';
  occupation: string;
  birthplace: string;
  isRecommended: boolean;
  status: 'draft' | 'published';
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
}

export interface Article {
  _id: string;
  title: string;
  slug: string;
  cover: string;
  summary: string;
  content: string;
  category: string;
  status: 'draft' | 'published';
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  _id: string;
  username: string;
  role: 'super' | 'admin' | 'editor';
  avatar: string;
}
