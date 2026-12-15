export type LibraryItem = {
  id: string; title: string; sourceUrl: string | null; platform: string | null; category: string | null;
  servings: number | null; folderId: string | null; thumbnail: string | null; tags: string[]; notes: string | null; createdAt: string;
};
export type Folder = { id: string; name: string };
