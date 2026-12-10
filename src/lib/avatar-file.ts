import { AVATAR_BYTES_LIMIT } from "@/config/avatars";

export function getAvatarFileFormat(bytes: Uint8Array) {
  if (bytes.length < 12) return null;
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpeg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return "png";
  if (
    [82, 73, 70, 70].every((byte, index) => bytes[index] === byte) &&
    [87, 69, 66, 80].every((byte, index) => bytes[index + 8] === byte)
  ) return "webp";
  return null;
}

export async function validateAvatarFile(file: File) {
  if (!file.size || file.size > AVATAR_BYTES_LIMIT) {
    throw new Error("Escolha uma imagem de até 2 MB.");
  }
  const format = getAvatarFileFormat(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (!format) throw new Error("Escolha um arquivo PNG, JPEG ou WebP válido.");
  return format;
}
