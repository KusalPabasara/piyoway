import { BadRequestException, Injectable } from "@nestjs/common";
import { UploadApiResponse, v2 as cloudinary } from "cloudinary";

@Injectable()
export class UsersUploadService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(
    file: Express.Multer.File,
    folder: string,
    transformation: Record<string, unknown>[],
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
          transformation,
        },
        (error, uploadedResult) => {
          if (error || !uploadedResult) return reject(error || new Error("Upload failed"));
          resolve(uploadedResult);
        },
      );

      stream.end(file.buffer);
    });

    return { url: result.secure_url, publicId: result.public_id };
  }
}