export const DISTRICTS_BY_PROVINCE: Record<string, string[]> = {
    "Western Province": ["Colombo District", "Gampaha District", "Kalutara District"],
    "Central Province": ["Kandy District", "Matale District", "Nuwara Eliya District"],
    "Southern Province": ["Galle District", "Matara District", "Hambantota District"],
    "Northern Province": ["Jaffna District", "Kilinochchi District", "Mannar District", "Vavuniya District", "Mullaitivu District"],
    "Eastern Province": ["Batticaloa District", "Ampara District", "Trincomalee District"],
    "North Western Province": ["Kurunegala District", "Puttalam District"],
    "North Central Province": ["Anuradhapura District", "Polonnaruwa District"],
    "Uva Province": ["Badulla District", "Monaragala District"],
    "Sabaragamuwa Province": ["Ratnapura District", "Kegalle District"]
};

// Start coordinates for Districts (Optional, can be computed from Centroids if needed later)
export const DISTRICT_CENTERS: Record<string, { lat: number, lng: number, zoom: number }> = {
    "Galle District": { lat: 6.0535, lng: 80.2084, zoom: 11 },
    // Add others as needed
};
