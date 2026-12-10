"use client";

import { useState } from "react";
import { DEFAULT_AVATAR_CODE, LEGACY_AVATARS, officialAvatarUrl, type AvatarRecord } from "@/config/avatars";
import { useVeritas } from "@/components/providers/veritas-provider";
import { cn } from "@/lib/utils";

const THUMBNAIL_SIZES = [32, 64, 128, 256] as const;
const defaultImage = LEGACY_AVATARS[0].image_path;

function thumbnailAt(avatar: AvatarRecord, size: number) {
  const width = THUMBNAIL_SIZES.find((value) => value >= size) ?? 256;
  return officialAvatarUrl(avatar.thumbnails[String(width)] ?? avatar.image_path);
}

function allowedCustomUrl(url: string | null | undefined) {
  const publicBucket = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return url && (
    /^data:image\/(?:png|jpeg|webp);base64,/.test(url) ||
    /^\/api\/avatars\/me\/image\?v=[a-f0-9-]+$/.test(url) ||
    (publicBucket && url.startsWith(`${publicBucket}/storage/v1/object/public/avatars/`))
  ) ? url : undefined;
}

export function UserAvatar({
  code,
  customUrl,
  size = 48,
  name,
  loading = false,
  fallback = defaultImage,
  avatar,
  className,
  eager = false,
  framed = true,
}: {
  code?: string;
  customUrl?: string | null;
  size?: number;
  name?: string;
  loading?: boolean;
  fallback?: string;
  avatar?: AvatarRecord;
  className?: string;
  eager?: boolean;
  framed?: boolean;
}) {
  const { avatarCatalog, preferences } = useVeritas();
  const [failed, setFailed] = useState<string | null>(null);
  const explicitAvatar = code !== undefined || avatar !== undefined;
  const avatarCode = code ?? avatar?.avatar_code ?? preferences.avatarCode ?? DEFAULT_AVATAR_CODE;
  const official = avatar ?? avatarCatalog.find((entry) => entry.avatar_code === avatarCode);
  const custom = allowedCustomUrl(customUrl === undefined && !explicitAvatar ? preferences.customAvatarDataUrl : customUrl);
  const legacy = LEGACY_AVATARS.find((entry) => entry.avatar_code === avatarCode);
  const oneX = official && thumbnailAt(official, size);
  const twoX = official && thumbnailAt(official, size * 2);
  const image = custom ?? oneX ?? legacy?.image_path ?? fallback;
  const broken = failed === image;
  const description = name ?? (explicitAvatar ? official?.label ?? "" : preferences.displayName);

  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center", framed && "overflow-hidden rounded-full bg-[var(--color-surface-elevated)]", className)}
      style={{ width: size, height: size }}
      aria-busy={loading || undefined}
    >
      {loading ? <span className="h-full w-full motion-safe:animate-pulse bg-[var(--color-border)]" /> : (
        // Os tamanhos de pixel art já são fornecidos pelo catálogo.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={broken ? fallback : image}
          srcSet={!broken && !custom && oneX && twoX && oneX !== twoX ? `${oneX} 1x, ${twoX} 2x` : undefined}
          alt={description}
          width={size}
          height={size}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(image)}
          className={cn("h-full w-full", custom ? "object-cover" : "object-contain")}
        />
      )}
    </span>
  );
}

export function SaintAvatar({ saintId, size = 48 }: { saintId: string; size?: number }) {
  const { avatarCatalog } = useVeritas();
  const avatar = avatarCatalog.find((entry) => entry.saint_code === saintId);
  return avatar ? <UserAvatar avatar={avatar} size={size} name="" /> : null;
}
