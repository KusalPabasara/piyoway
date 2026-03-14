import { CloudinaryAssetsService } from './cloudinary-assets.service';

describe('CloudinaryAssetsService', () => {
  const originalCloudName = process.env.CLOUDINARY_CLOUD_NAME;

  beforeEach(() => {
    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
  });

  afterAll(() => {
    process.env.CLOUDINARY_CLOUD_NAME = originalCloudName;
  });

  it('extracts the public ID from a standard Cloudinary upload URL', () => {
    const service = new CloudinaryAssetsService();

    expect(
      service.extractPublicId(
        'https://res.cloudinary.com/demo-cloud/image/upload/v1773076875/piyoway/pois/galle-fort.webp',
      ),
    ).toBe('piyoway/pois/galle-fort');
  });

  it('extracts the public ID when transformation segments are present', () => {
    const service = new CloudinaryAssetsService();

    expect(
      service.extractPublicId(
        'https://res.cloudinary.com/demo-cloud/image/upload/c_fill,w_1200/v1773076875/piyoway/discover/kandy-lake.webp',
      ),
    ).toBe('piyoway/discover/kandy-lake');
  });

  it('returns null for non-Cloudinary URLs', () => {
    const service = new CloudinaryAssetsService();

    expect(service.extractPublicId('https://example.com/image.jpg')).toBeNull();
  });
});
