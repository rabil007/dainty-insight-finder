export type UploadSubdir = "products" | "categories" | "services" | "blog";

const UPLOAD_PATH = /^\/uploads\/(products|categories|services|blog)\/[a-z0-9._-]+$/i;

export function isValidUploadPath(imagePath: string, subdir: UploadSubdir) {
  return UPLOAD_PATH.test(imagePath) && imagePath.startsWith(`/uploads/${subdir}/`);
}

export function assertValidUploadPath(imagePath: string, subdir: UploadSubdir) {
  if (!isValidUploadPath(imagePath, subdir)) {
    throw new Error("Invalid image path");
  }
}
