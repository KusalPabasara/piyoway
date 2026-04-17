import { BadRequestException, Injectable } from "@nestjs/common";
import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

@Injectable()
export class GuidesUploadService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(
    file: Express.Multer.File,
    folder = "piyoway/services/applications",
  ): Promise<{ url: string; publicId: string }> {
    if (!file) throw new BadRequestException("No file provided");

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException("Only JPEG, PNG, WebP, and AVIF images are allowed");
    }

    const result: UploadApiResponse = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          format: "webp",
          quality: "auto",
          transformation: [{ width: 1200, height: 1200, crop: "limit" }],
        },
        (error, uploadResult) => {
          if (error || !uploadResult) return reject(error || new Error("Upload failed"));
          resolve(uploadResult);
        },
      );
      stream.end(file.buffer);
    });

    return { url: result.secure_url, publicId: result.public_id };
  }
}
