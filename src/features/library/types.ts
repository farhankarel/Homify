export type LibraryItem = {
  id: string; title: string; sourceUrl: string | null; platform: string | null; category: string | null;
  servings: number | null; folderId: string | null; thumbnail: string | null; cover: string | null; tags: string[]; notes: string | null; createdAt: string;
};
/** The picture to show: the user's uploaded cover, else our copy of the link's thumbnail. */
export const coverOf = (i: { cover: string | null; thumbnail: string | null }) => i.cover ?? i.thumbnail;
export type Folder = { id: string; name: string };
