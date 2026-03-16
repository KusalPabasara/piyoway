import { Injectable, Logger } from "@nestjs/common";
import { v2 as cloudinary } from "cloudinary";

@Injectable()
export class CloudinaryAssetsService {
  private readonly logger = new Logger(CloudinaryAssetsService.name);

  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async deleteRemovedImages(previousUrls: string[], nextUrls: string[]): Promise<void> {
    const previous = new Set(previousUrls.filter(Boolean));
    const next = new Set(nextUrls.filter(Boolean));
    const removed = [...previous].filter((url) => !next.has(url));

    if (!removed.length) return;

    await Promise.all(removed.map((url) => this.deleteByUrl(url)));
  }

  async deleteByUrls(urls: string[]): Promise<void> {
    const uniqueUrls = [...new Set(urls.filter(Boolean))];
    if (!uniqueUrls.length) return;

    await Promise.all(uniqueUrls.map((url) => this.deleteByUrl(url)));
  }

  extractPublicId(url: string): string | null {
    if (!url) return null;

    try {
      const parsed = new URL(url);
      const expectedCloud = process.env.CLOUDINARY_CLOUD_NAME;
      const segments = parsed.pathname.split("/").filter(Boolean);
      const uploadIndex = segments.indexOf("upload");

      if (parsed.hostname !== "res.cloudinary.com" || uploadIndex === -1) {
        return null;
      }

      if (expectedCloud && segments[0] !== expectedCloud) {
        return null;
      }

      let assetSegments = segments.slice(uploadIndex + 1);

      // Skip transformation segments until the versioned asset path begins.
      const versionIndex = assetSegments.findIndex((segment) => /^v\d+$/.test(segment));
      if (versionIndex >= 0) {
        assetSegments = assetSegments.slice(versionIndex + 1);
      }

      if (!assetSegments.length) {
        return null;
      }

      const publicId = assetSegments.join("/").replace(/\.[a-z0-9]+$/i, "");
      return publicId || null;
    } catch {
      return null;
    }
  }

  private async deleteByUrl(url: string): Promise<void> {
    const publicId = this.extractPublicId(url);
    if (!publicId) return;

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      if (result.result !== "ok" && result.result !== "not found") {
        this.logger.warn(`Unexpected Cloudinary delete result for ${publicId}: ${result.result}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown Cloudinary delete error";
      this.logger.warn(`Failed to delete Cloudinary asset ${publicId}: ${message}`);
    }
  }
}
