export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  featured: boolean;
  img: string;
  gridImg?: string;
  content: string;
  keywords: string[];
  author_name?: string;
}
