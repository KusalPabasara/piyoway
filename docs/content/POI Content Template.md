# POI Content Template (Galle MVP)

Use this exact template for all Galle POIs to keep content consistent and testable.

## Required Fields
- `poi_slug`: kebab-case unique ID
- `title`: display name
- `region_slug`: `galle`
- `category_slug`: e.g., `heritage`, `beach`, `food`
- `short_description`: 1 sentence
- `full_description`: 2-4 short paragraphs
- `best_time_to_visit`: text (e.g., `Late afternoon`)
- `estimated_duration_min`: integer
- `price_level`: `FREE | LOW | MEDIUM | HIGH`
- `warnings`: array of strings
- `equipment`: array of strings
- `transport_notes`: short practical guidance
- `status`: `DRAFT | PUBLISHED`

## Optional Fields
- `latitude`
- `longitude`
- `images`: public URLs array
- `local_food_nearby`: array of food items
- `family_friendly`: boolean
- `accessibility_notes`

## CSV Header Example
```csv
poi_slug,title,region_slug,category_slug,short_description,full_description,best_time_to_visit,estimated_duration_min,price_level,warnings,equipment,transport_notes,status
```

## Review Checklist
- Facts are verified and not AI-invented.
- Safety/scam notes are practical and concise.
- Description is culturally respectful and neutral.
- Duration and price level are realistic.
