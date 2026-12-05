
import { randomUUID } from "crypto";
import { UploadApiResponse } from "cloudinary";

import cloudinary from "@/lib/cloudinary";

interface UploadImageOptions {
  file: File;
  folder: string;
}

export interface UploadedImage {
  url: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

type ImageFormat = "jpeg" | "png" | "webp";
export class InvalidImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidImageError";
  }
}
function detectImageFormat(buffer: Buffer): ImageFormat | null {
  // JPEG signature: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpeg";
  }

  // PNG signature
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    )
  ) {
    return "png";
  }

  // WebP signature: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export async function uploadImage({
  file,
  folder,
}: UploadImageOptions): Promise<UploadedImage> {
  const buffer = Buffer.from(await file.arrayBuffer());

  // Verify actual file content instead of trusting the MIME type.
  const detectedFormat = detectImageFormat(buffer);

  if (!detectedFormat) {
    throw new InvalidImageError(
  "Invalid image file. Only genuine JPEG, PNG and WebP images are allowed."
);
  }

  const expectedMimeType = {
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  }[detectedFormat];

  if (file.type !== expectedMimeType) {
   throw new InvalidImageError(
  "Invalid image file. Only genuine JPEG, PNG and WebP images are allowed."
);
  }

  const result = await new Promise<UploadApiResponse>(
    (resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `luna-baking-academy/${folder}`,
          public_id: randomUUID(),
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
          overwrite: false,
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          if (!result) {
            reject(new Error("Cloudinary returned no upload result"));
            return;
          }

          resolve(result);
        }
      );

      uploadStream.end(buffer);
    }
  );

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
  };
}
