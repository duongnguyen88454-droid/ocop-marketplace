// Chấp nhận đường dẫn ảnh HTTP/HTTPS (Cloudinary/Cloud) hoặc Data URL Base64 hợp lệ
export const IMAGE_URL_OR_BASE64_REGEX =
  /^(https?:\/\/[^\s]+|data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)$/i;

