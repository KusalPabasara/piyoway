## **Use Cases — Tourist Guide Assistant (Galle MVP)**

Below is a **practical, report-ready** Use Case section: actors, a use case diagram (text form), and **detailed use case specifications** with preconditions, main flow, alternate flows, and postconditions.

---

# **1\) Actors**

### **Primary Actors**

1. **Tourist (Guest)**  
   Unregistered visitor who can browse public content.  
2. **Tourist (Registered User)**  
   Logged-in user who can save itineraries and submit reviews.  
3. **Admin (Content Editor)**  
   Manages POIs, tips, foods, events, listings; publishes content.  
4. **Moderator (optional role)**  
   Handles reports and review moderation (can be same as Admin in MVP).

### **External/Supporting Actors (optional in MVP)**

* **Map Provider** (for map embedding/location link)  
* **Email Service** (for email verification / reset password)

---

# **2\) Use Case Diagram (text form)**

You can convert this into a diagram later (draw.io / StarUML / PlantUML). For the report, this is acceptable as “diagram description”.

**Tourist (Guest)**

* Browse Galle Content  
* View POI Details  
* View Tips (Arrival/Safety)  
* View Foods & Events  
* Browse Listings  
* View Reviews  
* Register / Login

**Tourist (Registered)**

* Manage Preferences/Profile  
* Generate Itinerary  
* Save Itinerary  
* View Saved Itineraries  
* Write Review  
* Report Review

**Admin**

* Login (Admin)  
* Manage Content (POIs, Tips, Foods, Events, Listings, Categories/Tags)  
* Publish/Unpublish Content  
* Moderate Reviews (Hide/Delete)  
* View Reports

**Moderator (optional)**

* View Reports  
* Moderate Reviews

---

# **3\) Detailed Use Case Specifications**

## **UC-01: Register Account**

**Primary Actor:** Tourist (Guest)

**Goal:** Create an account to use personalized features.

**Preconditions:** User is not logged in.

**Postconditions:** Account is created and user can login (and optionally verified).

**Main Flow**

1. User opens Register page.  
2. User enters email \+ password.  
3. System validates format and password policy.  
4. System creates user record (password hashed).  
5. System shows success message and logs user in OR asks to verify email (based on MVP decision).

**Alternate Flows**

* A1: Email already exists → system shows “account already exists”.  
* A2: Weak password → system shows policy guidance.

---

## **UC-02: Login**

**Primary Actor:** Tourist (Guest)

**Goal:** Authenticate and access registered features.

**Preconditions:** User has an account.

**Postconditions:** Valid session (JWT access \+ refresh token).

**Main Flow**

1. User opens login page.  
2. User enters email \+ password.  
3. System validates credentials.  
4. System issues access token and refresh token.  
5. User is redirected to dashboard/preferences.

**Alternate Flows**

* A1: Wrong credentials → show error and retry.  
* A2: Too many attempts → temporary rate limit (security).

---

## **UC-03: Manage Preferences/Profile**

**Primary Actor:** Tourist (Registered)

**Goal:** Store travel preferences for personalization.

**Preconditions:** User is logged in.

**Postconditions:** Preferences saved for itinerary engine.

**Main Flow**

1. User opens Profile/Preferences page.  
2. User selects:  
   * Country, travel style, interests, budget range, constraints.  
3. System validates and saves profile.  
4. System confirms saved successfully.

**Alternate Flows**

* A1: User skips optional fields → save defaults.

---

## **UC-04: Browse Galle Content**

**Primary Actor:** Tourist (Guest/Registered)

**Goal:** Explore POIs, foods, tips, events in Galle.

**Preconditions:** Content exists and is published.

**Postconditions:** User views content pages.

**Main Flow**

1. User selects “Galle” region.  
2. System shows categories (heritage, beach, food, etc.).  
3. User filters/sorts POIs (category/tags/budget).  
4. System shows list of POIs with short descriptions.

**Alternate Flows**

* A1: No results for filter → show “no matches” and reset option.

---

## **UC-05: View POI Details**

**Primary Actor:** Tourist (Guest/Registered)

**Goal:** See complete details for a selected POI.

**Preconditions:** POI is published.

**Postconditions:** POI details displayed including warnings/tips.

**Main Flow**

1. User selects a POI from list.  
2. System displays:  
   * description, best time, duration, price level  
   * equipment suggestions, warnings/scam tips  
   * map link/location  
   * reviews summary and recent reviews

**Alternate Flows**

* A1: POI removed/unpublished → show “content unavailable”.

---

## **UC-06: View Arrival/Safety Tips**

**Primary Actor:** Tourist (Guest/Registered)

**Goal:** Learn what to do on arrival and avoid scams.

**Preconditions:** Tips are available and published.

**Postconditions:** Tips displayed.

**Main Flow**

1. User opens Tips section.  
2. System displays categorized tips:  
   * SIM, cash/ATM, insurance, emergency, scams, etiquette  
3. User reads and optionally saves/bookmarks (optional MVP).

---

## **UC-07: Browse Listings (Hotels/Guides/Rentals)**

**Primary Actor:** Tourist (Guest/Registered)

**Goal:** Find hotels/guides/rentals info (informational only).

**Preconditions:** Listings are published.

**Postconditions:** Listing details displayed.

**Main Flow**

1. User opens Listings.  
2. User selects listing type: hotel/guide/rental.  
3. System shows filtered list.  
4. User opens listing detail page.  
5. System shows contact details, services, pricing range disclaimer.

**Alternate Flows**

* A1: No listings for a type → show message and suggest other type.

---

## **UC-08: Generate Itinerary (AI-assisted)**

**Primary Actor:** Tourist (Registered)

**Goal:** Generate a day-by-day trip plan for Galle.

**Preconditions:** User is logged in and Galle content exists.

**Postconditions:** Itinerary is generated and displayed.

**Main Flow**

1. User opens Itinerary Generator.  
2. User inputs:  
   * number of days / dates  
   * budget range  
   * interests and constraints  
   * travel style  
3. System runs itinerary engine (rules \+ scoring).  
4. System returns day-by-day plan:  
   * Morning / Afternoon / Evening  
   * POIs, foods, notes, warnings  
5. System shows explanation: “why this plan fits you”.

**Alternate Flows**

* A1: Too many constraints → system generates best-effort plan \+ warns user.  
* A2: Not enough POIs matching constraints → suggest relaxing constraints.

---

## **UC-09: Save Itinerary**

**Primary Actor:** Tourist (Registered)

**Goal:** Save generated itinerary for later.

**Preconditions:** Itinerary was generated; user logged in.

**Postconditions:** Itinerary stored and viewable later.

**Main Flow**

1. User clicks “Save itinerary”.  
2. System stores itinerary \+ items linked to POIs.  
3. System shows confirmation.  
4. User can open Saved Itineraries page.

**Alternate Flows**

* A1: Save fails (network) → show retry.

---

## **UC-10: Write Review**

**Primary Actor:** Tourist (Registered)

**Goal:** Submit rating \+ review for POI or listing.

**Preconditions:** User logged in. Target exists and is published.

**Postconditions:** Review stored and visible (immediately or after moderation).

**Main Flow**

1. User opens POI/listing detail page.  
2. User selects rating (1–5) and writes comment.  
3. System validates input (min length, profanity filter optional).  
4. System saves review (status \= visible or pending).  
5. Review appears in list.

**Alternate Flows**

* A1: User submits abusive content → system blocks or flags for moderation.  
* A2: Duplicate/spam → rate limit / restrict.

---

## **UC-11: Report Review**

**Primary Actor:** Tourist (Registered)

**Goal:** Report spam/fake/abusive review.

**Preconditions:** User logged in; review exists.

**Postconditions:** Report created for admin/moderator.

**Main Flow**

1. User clicks “Report” on a review.  
2. User selects reason (spam/abuse/fake/misleading).  
3. System stores report linked to the review.  
4. System confirms submission.

---

## **UC-12: Admin Manage Content (CRUD)**

**Primary Actor:** Admin

**Goal:** Create, update, delete content items.

**Preconditions:** Admin logged in with correct role.

**Postconditions:** Content saved as Draft or Published.

**Main Flow**

1. Admin logs into admin panel.  
2. Admin selects content type: POI/Tips/Foods/Events/Listings.  
3. Admin creates or edits item fields.  
4. Admin saves as Draft or Published.  
5. System updates database and confirms success.

**Alternate Flows**

* A1: Validation fails → highlight required fields.  
* A2: Delete blocked if referenced (optional rule) → show safe delete info.

---

## **UC-13: Publish/Unpublish Content**

**Primary Actor:** Admin

**Goal:** Control content visibility.

**Preconditions:** Admin logged in; content exists.

**Postconditions:** Content status updated.

**Main Flow**

1. Admin opens content item.  
2. Admin changes status Draft ↔ Published.  
3. System updates and refreshes public visibility.

---

## **UC-14: Moderate Reviews & Handle Reports**

**Primary Actor:** Admin/Moderator

**Goal:** Keep platform trustworthy.

**Preconditions:** Admin/moderator logged in.

**Postconditions:** Review may be hidden/removed; report closed.

**Main Flow**

1. Admin opens Reports page.  
2. Admin reviews reported review details.  
3. Admin takes action:  
   * keep visible  
   * hide  
   * delete (optional)  
4. System logs moderation action.  
5. Report marked resolved.

**Alternate Flows**

* A1: Multiple reports → auto-hide threshold (future enhancement).

---

# **4\) Notes for Implementation (NestJS alignment)**

* Use JWT guards for Registered actions (itinerary, reviews).  
* Use RolesGuard for Admin endpoints.  
* Keep targets in reviews generic: targetType \+ targetId (POI vs Listing).  
* For MVP, moderation can be simple (hide/unhide).

---

Docker on VPS).

