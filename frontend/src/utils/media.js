import { BASE_URL } from '@/config';

export const DEFAULT_AVATAR = '/images/default_avatar.svg';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validate an image File before upload (JPG, JPEG, PNG, WEBP up to 5 MB).
 * Returns an error string if invalid, or null if valid.
 */
export function validateImageFile(file) {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, JPEG, PNG, and WEBP images are allowed.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image size must be 5 MB or smaller.';
  }
  return null;
}

/**
 * Apply Cloudinary auto-centered square crop for avatar URLs so any aspect ratio
 * fits cleanly inside circular frames without stretching or distortion.
 */
function applyCloudinaryAvatarTransform(url) {
  const uploadSegment = '/image/upload/';
  if (!url.includes('res.cloudinary.com') || !url.includes(uploadSegment)) {
    return url;
  }
  const [prefix, rest] = url.split(uploadSegment);
  if (!rest || rest.startsWith('c_')) {
    return url;
  }
  return `${prefix}${uploadSegment}c_fill,g_auto,w_400,h_400,q_auto,f_auto/${rest}`;
}

/**
 * Resolve a user's avatar path or URL to a displayable image source.
 */
export function getAvatarUrl(avatarPath) {
  if (!avatarPath || avatarPath === 'default.jpg') return DEFAULT_AVATAR;
  if (avatarPath.startsWith('http')) return applyCloudinaryAvatarTransform(avatarPath);
  return `${BASE_URL}/${avatarPath.replace(/^\//, '')}`;
}

/**
 * Resolve a post media path or URL to a displayable image source.
 */
export function getMediaUrl(mediaPath) {
  if (!mediaPath) return '';
  if (mediaPath.startsWith('http')) return mediaPath;
  return `${BASE_URL}/${mediaPath.replace(/^\//, '')}`;
}
