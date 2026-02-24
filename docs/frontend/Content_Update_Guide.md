# How to Manually Update Content and Images

The content for the Piyo Way application is managed in a central data file. Follow these steps to update images or text for the home page.

## 1. Locate the Data File
Open the following file in your editor:
`apps/web/src/data/MockData.ts`

## 2. Update Images
Look for the `image` field in the various sections (`SEASONAL_HIGHLIGHTS`, `FEATURED_EXPERIENCES`, etc.).

**Example:**
```typescript
export const SEASONAL_HIGHLIGHTS = [
  {
    id: 'south-beach',
    name: 'South & West Coast Beach Season',
    months: 'Dec – March',
    // CHANGE THIS URL to your new image URL
    image: 'https://images.unsplash.com/photo-1544203107-7756f1082c3c...', 
    description: '...'
  },
  // ...
];
```

## 3. Recommended Image Sources
Since you are updating manually, you can visit [Unsplash](https://unsplash.com/s/photos/sri-lanka) or any other image host, copy the direct image address (ending in .jpg or .png usually), and paste it into the `image` field.

- **Unsplash**: Click on a photo -> Right Click "Copy Image Address".
- **Local Images**: If you want to use local images, place them in `apps/web/public/images/` and verify the path (e.g., `/images/my-photo.jpg`). Note that local images are preferred for production.

## 4. Save and Check
After saving `MockData.ts`, the application will automatically reload with the new images.
