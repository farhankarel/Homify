# HOMIFY — PRODUCT REQUIREMENTS DOCUMENT

**Version:** 1.0  
**Platform:** Responsive Web Application  
**Design Source:** Figma  
**Development:** Claude Code  
**Deployment:** Vercel

---

# 1. Product Overview

## 1.1 Product Vision

Homify is a family and home management application that helps households organize daily responsibilities, manage household inventory, plan meals, coordinate family activities, and build better routines together.

Homify combines household management, family collaboration, and gamification into one simple platform.

The goal is to make household management more organized, collaborative, and less mentally demanding.

## 1.2 Target Users

- Parents managing household responsibilities.
- Families with children.
- Couples sharing household tasks.
- Households with domestic helpers.
- Individuals who want to organize their home routines.

## 1.3 Core Product Principles

1. Simple and intuitive: users should not need extensive setup.
2. Family collaboration: household responsibilities can be shared.
3. Automation first: reduce repetitive manual input.
4. Flexible assignment: tasks can be assigned to different family members.
5. Connected ecosystem: activities, inventory, grocery, and meal planning should work together.
6. Gamification: encourage consistency through stars, progress, and achievements.
7. Mobile-first: essential household tasks should be easy to access from a phone.

---

# 2. Technology Direction

Recommended stack:

| Layer | Technology |
|---|---|
| Framework | Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui + custom components |
| Icons | Lucide |
| Database | Supabase / PostgreSQL |
| Authentication | Supabase Auth |
| File Storage | Supabase Storage |
| Deployment | Vercel |
| Version Control | GitHub |
| Design Reference | Figma |

Architecture requirements:

- Responsive web application.
- Mobile-first layouts.
- Reusable UI components.
- Feature-based code organization.
- Clear separation between UI, business logic, and data access.
- Secure household-level data access.
- Scalable database structure.
- Environment variables for secrets and service credentials.

The implementation must remain compatible with the existing repository and its installed dependencies where possible.

---

# 3. Application Structure

Main navigation:

1. Home
2. Activity Plan
3. Inventory
4. Meal Plan
5. Article Library
6. Family Profile

Grocery should be accessible from the Inventory section and relevant meal-planning workflows.

The interface should provide consistent desktop and mobile navigation.

---

# 4. Onboarding

## 4.1 Objective

Help users create their household with minimal effort.

## 4.2 Onboarding Flow

Step 1 — Create Household
- Household name.
- Household owner.

Step 2 — Add Family Members
- Number of household members.
- Member name.
- Relationship or role.
- Profile photo (optional).

Step 3 — Children Information
- Ask whether the household has children.
- If yes, allow users to add children's names and ages.

Step 4 — Household Setup
- Select available rooms.
- Suggested rooms:
  - Living Room
  - Kitchen
  - Bedroom
  - Bathroom
  - Laundry Room
  - Dining Room
  - Other

Step 5 — Initial Preferences
- Allow users to activate suggested activity plans.
- Allow users to skip and complete setup later.

Important:
- Do not force users to complete every onboarding step.
- Users should be able to edit household information later.
- Provide sensible defaults.

---

# 5. Home Dashboard

## 5.1 Objective

The Home page is the central overview of household activities.

It should answer:

- What needs to be done today?
- Who is responsible?
- What is the household progress?
- Is any inventory running low?
- What is planned for meals?

## 5.2 Main Sections

### A. Household Overview
- Greeting.
- Current date.
- Household name.
- Family members.

### B. Inventory Overview
- Low-stock items.
- Out-of-stock items.
- Inventory alerts.
- Shortcut to Inventory and Grocery.

### C. Family Progress
- Individual stars.
- Household progress.
- Weekly goal.
- Achievement overview.

### D. Today's Activities
- Activity title.
- Room.
- Assigned member.
- Scheduled time.
- Completion status.
- Star reward.

### E. Room Overview
- List of household rooms.
- Number of activities per room.
- Room progress.

### F. Meal Plan Preview
- Breakfast.
- Lunch.
- Dinner.
- Snacks.

### G. Article Library Preview
- Recently saved content.
- Favorite recipes.
- Useful household guides.

## 5.3 Empty States

Home must support different empty states:

1. No activities have been activated.
2. Activity templates exist but have not been assigned.
3. No inventory has been added.
4. No meal plan has been created.

Each empty state should provide a relevant next action.

Do not show an empty dashboard that leaves users unsure what to do next.

---

# 6. Activity Plan

## 6.1 Objective

Help households organize recurring and one-time household responsibilities.

## 6.2 Activity Plan Concept

Homify provides predefined activity templates based on household rooms.

Users should not need to create every household task manually.

Example:

Kitchen:
- Clean countertop.
- Clean stove.
- Mop kitchen floor.
- Wash dishes.
- Clean refrigerator.
- Organize kitchen cabinets.

Bedroom:
- Make the bed.
- Organize clothes.
- Change bedsheets.
- Clean bedroom floor.

Bathroom:
- Clean sink.
- Clean toilet.
- Clean shower area.
- Refill bathroom supplies.

## 6.3 Activity Plan Flow

1. User opens Activity Plan.
2. User sees available rooms.
3. User selects a room.
4. Homify displays suggested activities.
5. User activates selected activities or an entire plan.
6. User assigns activities to household members.
7. User configures schedules.
8. Activities appear in the calendar and Home dashboard.

## 6.4 Activity Creation

Fields:

- Activity name.
- Description.
- Room.
- Assigned member.
- Date.
- Time.
- Repeat schedule.
- Inventory or supplies required.
- Related article (optional).
- Star reward.
- Completion status.

## 6.5 Scheduling

Support:

- One-time activities.
- Daily repetition.
- Weekly repetition.
- Monthly repetition.
- Custom repetition.

Users must be able to edit an individual occurrence or the entire recurring schedule.

## 6.6 Activity Completion

When an assigned member completes an activity:

- Update its status to completed.
- Record completion date and time.
- Award 3 stars by default.
- Update the member's progress.
- Update household progress.

Rules:
- Each activity occurrence can only award stars once.
- Reopening or editing a completed activity must not create duplicate rewards.
- Completion history should be accessible.

## 6.7 Activity Templates

Activity templates should be reusable.

Users should be able to:
- Activate a predefined template.
- Customize activity names.
- Add custom activities.
- Disable activities.
- Change assignments.
- Change schedules.

---

# 7. Inventory Management

## 7.1 Objective

Help users track household supplies without requiring constant manual checklist updates.

## 7.2 Inventory Philosophy

Use a hybrid inventory system:

- Automatic assistance for adding and identifying products.
- Manual confirmation for important stock changes.
- Simple manual adjustment when an item is used, replenished, or finished.

The system should reduce unnecessary user input.

## 7.3 Adding Inventory

Support three methods:

### A. Receipt Upload
- Upload receipt photo.
- Use OCR/AI to identify purchased items.
- Extract product name and quantity when available.
- Allow users to review extracted data.
- Confirm before saving.

### B. Product Photo
- Upload or take a product photo.
- Identify the product when possible.
- Suggest product name and category.
- Allow manual correction.

### C. Manual Entry
- Product name.
- Category.
- Quantity.
- Unit.
- Minimum stock threshold.
- Storage location.
- Expiration date (optional).

## 7.4 Inventory Data

Each inventory item should support:

- Product name.
- Category.
- Current quantity.
- Unit.
- Minimum stock.
- Status.
- Storage location.
- Expiration date.
- Purchase history.
- Last updated date.

## 7.5 Stock Status

Possible statuses:

- In Stock.
- Low Stock.
- Out of Stock.

Low-stock status should be calculated from the minimum stock threshold.

## 7.6 Inventory Update Flow

Users should be able to:

- Add new stock.
- Increase current quantity.
- Reduce quantity.
- Mark as finished.
- Mark as out of stock.
- Correct an inaccurate quantity.

Do not force users to manually check every inventory item on a regular basis.

## 7.7 Inventory and Grocery Connection

When an item becomes low or out of stock:

- Suggest adding it to Grocery.
- Avoid creating duplicate grocery items.
- Allow users to dismiss the suggestion.
- Keep inventory and grocery status synchronized.

---

# 8. Grocery

## 8.1 Objective

Create a single shopping list connected to household inventory and meal planning.

## 8.2 Grocery Sources

Items can be added from:

1. Inventory low-stock alerts.
2. Meal Plan missing ingredients.
3. Manual user input.

## 8.3 Grocery Item

Fields:

- Item name.
- Quantity.
- Unit.
- Category.
- Source.
- Purchase status.

## 8.4 Grocery Flow

1. User opens Grocery.
2. User sees all shopping needs.
3. User adds, edits, or removes items.
4. User marks items as purchased.
5. Purchased items can update the corresponding inventory stock.
6. User confirms the received quantity before inventory is updated.

Avoid duplicate items when the same product is added from different sources.

---

# 9. Meal Plan

## 9.1 Objective

Help families organize daily and weekly meals.

## 9.2 Meal Categories

- Breakfast.
- Lunch.
- Dinner.
- Snacks.

## 9.3 Meal Planning Features

- Daily and weekly calendar.
- Add meals manually.
- Save meals from Article Library.
- Attach recipes.
- View ingredients.
- View cooking instructions.
- Suggest meals based on available inventory.

## 9.4 Inventory Integration

When a meal is added:

1. Identify its ingredients.
2. Compare ingredients with available inventory.
3. Identify missing ingredients.
4. Suggest adding missing ingredients to Grocery.
5. Avoid duplicate grocery entries.

---

# 10. Article Library

## 10.1 Objective

Create one central place to save, organize, create, and share useful knowledge for the household.

Article Library is not limited to traditional articles.

It should support content from:
- TikTok.
- Instagram.
- YouTube.
- Websites.
- User-created content.

## 10.2 Content Categories

Suggested categories:

- Recipes.
- Child Education.
- Parenting.
- Household Cleaning.
- Organization.
- Home Maintenance.
- Tips & Inspiration.
- Other.

## 10.3 Save External Content

Users should be able to save a URL.

Store:
- URL.
- Content title.
- Thumbnail when available.
- Description.
- Category.
- Tags.
- Saved by.
- Created date.

If automatic metadata extraction is unavailable, allow manual entry.

Do not assume external platforms provide unrestricted access to their media.

## 10.4 Create Content

Users should be able to create their own content.

Content fields:
- Title.
- Description.
- Category.
- Cover image.
- Photos.
- Video links.
- Steps.
- Ingredients (optional).
- Tags.

## 10.5 Step-by-Step Content

Support structured instructions.

Example recipe:

1. Recipe information.
2. Ingredients.
3. Preparation steps.
4. Photos or video for each step.
5. Notes.

This structure should also work for cleaning tutorials and children's learning activities.

## 10.6 Collaboration

Users should be able to:
- Save content.
- Share content with household members.
- Comment.
- Edit their own content.
- Bookmark favorites.

## 10.7 Integration

- Recipes can be added to Meal Plan.
- Cleaning guides can be linked to Activity Plan.
- Educational content can be saved for future activities.

---

# 11. Family Profile and Gamification

## 11.1 Objective

Make family participation visible and encourage consistent routines.

## 11.2 Family Profile

Display:
- Household information.
- Family member list.
- Individual progress.
- Activity completion history.
- Stars earned.
- Achievements.

## 11.3 Family Member Profile

Each member should have:
- Name.
- Profile image.
- Role.
- Activity history.
- Total stars.
- Weekly progress.
- Achievements.

## 11.4 Gamification

Default reward:
- 3 stars per completed activity.

Support:
- Individual progress.
- Weekly household goals.
- Achievement badges.
- Activity history.
- Family progress overview.

Star transactions must be recorded to avoid duplicate rewards and enable future auditing.

---

# 12. Authentication and Household Permissions

## 12.1 Authentication

Support:
- Email sign-up.
- Email login.
- Password reset.
- Session management.

Additional login methods may be implemented later.

## 12.2 Household Collaboration

Users should be able to:
- Create a household.
- Invite family members.
- Join through invitation or household code.
- View shared household activities.
- Manage their own profile.

## 12.3 Roles

Suggested roles:

- Owner: full household administration.
- Adult Member: manage household activities and shared data.
- Child Member: participate in assigned activities.
- Helper: access assigned household responsibilities.

Permissions must be enforced at the data layer, not only hidden in the UI.

---

# 13. Data Model

Proposed entities:

### Users
- id
- email
- name
- avatar_url
- created_at

### Households
- id
- name
- owner_id
- created_at

### Household Members
- id
- household_id
- user_id
- display_name
- relationship
- role
- created_at

### Rooms
- id
- household_id
- name
- created_at

### Activity Templates
- id
- room_category
- name
- description
- default_reward

### Activities
- id
- household_id
- room_id
- template_id
- title
- description
- assigned_member_id
- scheduled_at
- recurrence_rule
- status
- reward_stars
- created_at

### Activity Completions
- id
- activity_id
- completed_by
- completed_at
- stars_awarded

### Inventory Items
- id
- household_id
- name
- category
- quantity
- unit
- minimum_stock
- location
- expiration_date
- updated_at

### Inventory Transactions
- id
- inventory_item_id
- transaction_type
- quantity_change
- source
- created_by
- created_at

### Grocery Items
- id
- household_id
- name
- quantity
- unit
- source
- is_purchased
- inventory_item_id
- created_at

### Meals
- id
- household_id
- date
- meal_type
- title
- recipe_content_id

### Articles / Content
- id
- household_id
- title
- description
- source_url
- category
- cover_image
- created_by
- created_at

### Content Steps
- id
- content_id
- position
- instruction
- media_url

### Comments
- id
- content_id
- user_id
- comment
- created_at

### Star Transactions
- id
- household_id
- member_id
- activity_completion_id
- amount
- created_at

This schema is a starting proposal. Review relationships, indexes, constraints, and access policies before implementation.

---

# 14. UX/UI Requirements

## 14.1 Design Direction

Follow the supplied Figma design as the primary visual reference.

Brand:
- Purple and green identity.
- Friendly and welcoming.
- Modern and clean.
- Soft rounded cards.
- Clear visual hierarchy.
- Minimal cognitive load.

## 14.2 Responsive Behavior

Desktop:
- Persistent navigation.
- Dashboard with flexible content layout.
- Efficient use of horizontal space.

Mobile:
- Mobile-first layout.
- Bottom navigation or an equivalent compact navigation pattern.
- Large touch targets.
- Readable typography.
- Quick actions for common tasks.

## 14.3 UX Principles

- Avoid unnecessary forms.
- Prefer sensible defaults.
- Use contextual empty states.
- Provide clear confirmation for destructive actions.
- Provide loading, success, and error states.
- Keep important actions accessible.
- Avoid unnecessary navigation steps.

---

# 15. Non-Functional Requirements

- Responsive across mobile, tablet, and desktop.
- Secure authentication and authorization.
- Household data isolation.
- Input validation.
- Accessible controls and readable contrast.
- Efficient loading and optimized images.
- Error handling.
- Reliable recurring activity generation.
- No duplicate activity completion or star transactions.
- No duplicate grocery entries.
- Maintainable code architecture.

---

# 16. Development Phases

## Phase 1 — Foundation
- Project setup.
- Design system.
- Shared components.
- Responsive application shell.
- Navigation.
- Mock data.

## Phase 2 — Home Dashboard
- Household overview.
- Activity preview.
- Family progress.
- Inventory alerts.
- Meal preview.
- Empty states.

## Phase 3 — Activity Plan
- Room templates.
- Activity creation.
- Assignment.
- Recurrence.
- Completion.
- Star rewards.

## Phase 4 — Inventory and Grocery
- Inventory list.
- Stock adjustments.
- Low-stock detection.
- Grocery list.
- Inventory synchronization.
- Receipt and image input as a later enhancement.

## Phase 5 — Meal Plan
- Calendar.
- Meal creation.
- Recipe integration.
- Missing ingredients.

## Phase 6 — Article Library
- Save external links.
- Create content.
- Step-by-step content.
- Media uploads.
- Comments and sharing.

## Phase 7 — Family and Authentication
- User accounts.
- Household membership.
- Roles and permissions.
- Family profile.
- Progress and achievements.

## Phase 8 — Quality and Launch
- Testing.
- Responsive QA.
- Security review.
- Performance review.
- Production deployment.

---

# 17. MVP Priorities

The first usable version should prioritize:

1. Household setup.
2. Home dashboard.
3. Activity Plan.
4. Activity assignment.
5. Activity completion and stars.
6. Inventory management.
7. Grocery list.
8. Basic Meal Plan.
9. Basic Article Library.

Advanced AI recognition, receipt OCR, sophisticated recommendation engines, and advanced analytics can follow after the core workflows are stable.

---

# 18. Acceptance Criteria

Homify MVP is considered functional when:

- Users can access the application.
- Users can create or join a household.
- Users can add family members.
- Users can activate room-based activity templates.
- Users can assign activities.
- Users can schedule recurring activities.
- Users can complete activities.
- Stars are awarded only once per completion.
- Users can add and update inventory.
- Low-stock items can be added to Grocery.
- Purchased grocery items can update inventory after confirmation.
- Users can create a basic meal plan.
- Users can save and organize household content.
- Household data is protected from unauthorized access.
- The application works on desktop and mobile.
- The application can be deployed to Vercel.

---

# 19. Product Success Principles

Homify should reduce the mental load of managing a household.

Success is not measured by the number of features alone.

The product should make it easier for family members to understand:
- What needs to be done.
- Who is responsible.
- What supplies are available.
- What needs to be purchased.
- What the family has planned.
- How everyone contributes to the household.
