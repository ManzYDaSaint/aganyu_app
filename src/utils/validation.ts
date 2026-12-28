const MALAWI_PHONE_REGEX = /^\+265[89]\d{8}$/;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function isValidMalawiPhone(phone: string): boolean {
  return MALAWI_PHONE_REGEX.test(phone.trim());
}

export function validateUploadFile(file: {
  size?: number;
  mimeType?: string;
}): string | null {
  if (file.size && file.size > MAX_UPLOAD_BYTES) {
    return "File size must be 5 MB or smaller.";
  }
  const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (file.mimeType && !allowed.includes(file.mimeType)) {
    return "Only PDF, JPEG, PNG, or WebP files are allowed.";
  }
  return null;
}
