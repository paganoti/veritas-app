import initialCatalog from "./avatar-catalog.json";
import imageManifest from "./avatar-assets.json";
import { CATHOLIC_AVATARS } from "./site";
import { normalizeText } from "@/lib/utils";

export const AVATAR_CATEGORIES = {
  jesus: "Jesus Cristo",
  "nossa-senhora": "Nossa Senhora",
  santos: "Santos",
  santas: "Santas",
  arcanjos: "Arcanjos",
  simbolos: "Símbolos católicos",
} as const;

export type AvatarCategory = keyof typeof AVATAR_CATEGORIES;

export interface AvatarRecord {
  avatar_code: string;
  slug: string;
  label: string;
  category: AvatarCategory;
  description: string;
  image_path: string;
  thumbnails: Record<string, string>;
  saint_code: string | null;
  search_keywords: string[];
  is_active: boolean;
  sort_order: number;
}

export const AVATAR_CODE = /^AVT-\d{2,9}$/;
export const LEGACY_AVATARS = CATHOLIC_AVATARS;
export const DEFAULT_AVATAR_CODE = "AVT-01";
export const AVATAR_BYTES_LIMIT = 2 * 1024 * 1024;
export const PROFILE_AVATAR_BUCKET = "veritas-profile-avatars";
export const OFFICIAL_AVATAR_BUCKET = "veritas-official-avatars";

const images: Record<string, { image_path: string; thumbnails: Record<string, string> }> = imageManifest;

export const INITIAL_AVATAR_CATALOG: AvatarRecord[] = initialCatalog.map((item) => {
  const image = images[item.slug];
  return {
    avatar_code: item.avatar_code,
    slug: item.slug,
    label: item.label,
    category: item.category as AvatarCategory,
    description: "",
    image_path: image?.image_path ?? "",
    thumbnails: image?.thumbnails ?? {},
    saint_code: item.saint_code,
    search_keywords: item.search_keywords,
    is_active: Boolean(image),
    sort_order: item.sort_order,
  };
});

export function avatarSearchText(avatar: AvatarRecord) {
  return normalizeText([avatar.label, avatar.slug, ...avatar.search_keywords].join(" "));
}

export function officialAvatarUrl(path: string) {
  if (/^\/avatars\/(?:[a-z0-9-]+\/)+[a-z0-9-]+\.webp$/.test(path)) return path;
  const storagePath = /^storage:([a-z0-9-]+\/[a-z0-9-]+\/(?:32|64|128|256|512)\.webp)$/.exec(path)?.[1];
  const project = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return storagePath && project
    ? `${project.replace(/\/$/, "")}/storage/v1/object/public/${OFFICIAL_AVATAR_BUCKET}/${storagePath}`
    : undefined;
}

export function profileAvatarUrl(path: unknown, userId: string) {
  if (typeof path !== "string" || !path.startsWith(`${userId}/`)) return null;
  const version = /^([a-f0-9-]{36})\.webp$/.exec(path.slice(userId.length + 1))?.[1];
  return version ? `/api/avatars/me/image?v=${version}` : null;
}
