export type LibraryItem = {
  id: string; title: string; sourceUrl: string | null; platform: string | null; category: string | null;
  servings: number | null; tags: string[]; notes: string | null; createdAt: string;
};
