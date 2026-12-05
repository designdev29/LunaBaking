
import cloudinary from "@/lib/cloudinary";

const CLOUDINARY_FOLDER_PREFIX = "luna-baking-academy/";

export async function deleteImage(publicId: string): Promise<boolean> {
  const normalizedPublicId = publicId.trim();

  // Only allow deletion inside the academy's Cloudinary folder.
  if (
    !normalizedPublicId.startsWith(CLOUDINARY_FOLDER_PREFIX) ||
    normalizedPublicId.length <= CLOUDINARY_FOLDER_PREFIX.length
  ) {
    throw new Error("Invalid Cloudinary image reference");
  }

  const result = await cloudinary.uploader.destroy(
    normalizedPublicId,
    {
      resource_type: "image",
      invalidate: true,
    }
  );

  if (result.result === "ok") {
    return true;
  }

  if (result.result === "not found") {
    return false;
  }

  throw new Error("Cloudinary image deletion failed");
}
