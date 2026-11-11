-- =============================================================================
-- ROOMIE: Smart Roommate Discovery & Compatibility Platform
-- Production Relational Schema (PostgreSQL / MySQL 8+ compatible)
-- 19 Core Tables with Primary Keys, Foreign Keys, Indexes, and Constraints
-- =============================================================================

-- 1. Users (Core Authentication & Identity)
CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    age INT NOT NULL CHECK (age >= 18),
    gender VARCHAR(32) NOT NULL,
    preferred_roommate_gender VARCHAR(32) NOT NULL,
    current_city VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    gov_id_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'deleted')),
    last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    show_online_status BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_users_city ON users(current_city);
CREATE INDEX idx_users_status ON users(account_status);

-- 2. UserProfiles (Extended Public & Semi-Private Profile Information)
CREATE TABLE user_profiles (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    occupation VARCHAR(120) NOT NULL,
    organization VARCHAR(150),
    preferred_locality VARCHAR(150) NOT NULL,
    monthly_budget_min INT NOT NULL,
    monthly_budget_max INT NOT NULL,
    move_in_date VARCHAR(64) NOT NULL,
    bio TEXT NOT NULL,
    about_me TEXT,
    what_im_looking_for TEXT,
    interests JSON NOT NULL,
    lifestyle_tags JSON NOT NULL,
    privacy_hide_smoking_drinking BOOLEAN NOT NULL DEFAULT FALSE,
    privacy_hide_last_seen BOOLEAN NOT NULL DEFAULT FALSE,
    has_room BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. LifestyleAnswers (All 55 Questionnaire Responses across 10 Categories)
CREATE TABLE lifestyle_answers (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    -- Category 1: Basic Lifestyle (Q1-Q5)
    q1_chronotype VARCHAR(64),
    q2_daily_routine VARCHAR(64),
    q3_time_at_home VARCHAR(64),
    q4_social_level VARCHAR(64),
    q5_personal_space VARCHAR(64),
    -- Category 2: Smoking, Drinking & Habits (Q6-Q11)
    q6_smoking VARCHAR(64),
    q7_comfortable_smoker VARCHAR(64),
    q8_drinking VARCHAR(64),
    q9_comfortable_drinker VARCHAR(64),
    q10_has_pets VARCHAR(64),
    q11_comfortable_pets VARCHAR(64),
    -- Category 3: Cleanliness & Organization (Q12-Q16)
    q12_cleanliness_level VARCHAR(64),
    q13_cleaning_frequency VARCHAR(64),
    q14_dishes_in_sink VARCHAR(64),
    q15_cleaning_schedule_pref VARCHAR(64),
    q16_organization_style VARCHAR(64),
    -- Category 4: Food & Kitchen Habits (Q17-Q21)
    q17_food_preference VARCHAR(64),
    q18_cooking_frequency VARCHAR(64),
    q19_share_groceries VARCHAR(64),
    q20_kitchen_expense_split VARCHAR(64),
    q21_comfortable_nonveg_cooking VARCHAR(64),
    -- Category 5: Social Life & Guests (Q22-Q26)
    q22_invite_friends_freq VARCHAR(64),
    q23_overnight_guests VARCHAR(64),
    q24_partner_visiting VARCHAR(64),
    q25_house_parties VARCHAR(64),
    q26_home_privacy_expectation VARCHAR(64),
    -- Category 6: Personality & Conflict Management (Q27-Q32)
    q27_personality_type VARCHAR(64),
    q28_conflict_handling VARCHAR(64),
    q29_roommate_relationship_pref VARCHAR(64),
    q30_biggest_pet_peeve TEXT,
    q31_non_negotiable TEXT,
    q32_ideal_roommate_sentence TEXT,
    -- Category 7: Sleep & Noise Preferences (Q33-Q36)
    q33_sleep_time VARCHAR(64),
    q34_wake_time VARCHAR(64),
    q35_music_at_home VARCHAR(64),
    q36_comfortable_late_night_work VARCHAR(64),
    -- Category 8: Financial Compatibility (Q37-Q41)
    q37_monthly_rent_budget VARCHAR(64),
    q38_security_deposit_pref VARCHAR(64),
    q39_utility_bill_split VARCHAR(64),
    q40_hire_housekeeper VARCHAR(64),
    q41_rent_payment_method VARCHAR(64),
    -- Category 9: Room & Living Preferences (Q42-Q48)
    q42_accommodation_type VARCHAR(64),
    q43_bathroom_pref VARCHAR(64),
    q44_furnishing_pref VARCHAR(64),
    q45_preferred_amenities JSON,
    q46_location_commute VARCHAR(120),
    q47_planned_move_time VARCHAR(64),
    q48_expected_stay_duration VARCHAR(64),
    -- Category 10: Fun Personality Questions (Q49-Q55)
    q49_ideal_sunday TEXT,
    q50_spend_money_on TEXT,
    q51_apartment_must_have TEXT,
    q52_instantly_annoys_me TEXT,
    q53_perfect_movie_night TEXT,
    q54_if_we_disagree TEXT,
    q55_home_vibe TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. RoommatePreferences (Configurable Mandatory Dealbreakers & Filters)
CREATE TABLE roommate_preferences (
    user_id VARCHAR(64) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    dealbreaker_no_smoking BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_no_drinking BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_vegetarian_only BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_no_pets BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_no_overnight_guests BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_same_gender_only BOOLEAN NOT NULL DEFAULT FALSE,
    preferred_min_age INT NOT NULL DEFAULT 18,
    preferred_max_age INT NOT NULL DEFAULT 40,
    preferred_cities JSON NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. UserPhotos (Multiple Profile Photos & Ordering)
CREATE TABLE user_photos (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_user_photos_user ON user_photos(user_id);

-- 6. Likes (Pass / Like / Super Like Swipes)
CREATE TABLE likes (
    id VARCHAR(64) PRIMARY KEY,
    from_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    to_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('like', 'super_like', 'pass')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(from_user_id, to_user_id)
);
CREATE INDEX idx_likes_to_user ON likes(to_user_id, action_type);

-- 7. Matches (Mutual Roommate Matches with Calculated Compatibility)
CREATE TABLE matches (
    id VARCHAR(64) PRIMARY KEY,
    user_one_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_two_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    compatibility_score INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'unmatched', 'blocked')),
    matched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_one_id, user_two_id)
);
CREATE INDEX idx_matches_u1 ON matches(user_one_id);
CREATE INDEX idx_matches_u2 ON matches(user_two_id);

-- 8. Conversations (Chat Threads Linked to Matches or Property Inquiries)
CREATE TABLE conversations (
    id VARCHAR(64) PRIMARY KEY,
    match_id VARCHAR(64) REFERENCES matches(id) ON DELETE SET NULL,
    participant_one_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    participant_two_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scheduled_call_at TIMESTAMP,
    scheduled_meeting_location VARCHAR(255),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. Messages (Real-Time Text, Image, Voice Note & Call Scheduling Messages)
CREATE TABLE messages (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_type VARCHAR(24) NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'voice_note', 'call_invite', 'meeting_invite')),
    content TEXT NOT NULL,
    attachment_url TEXT,
    voice_duration_sec INT,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at);

-- 10. Properties (Room & Shared Apartment Listings)
CREATE TABLE properties (
    id VARCHAR(64) PRIMARY KEY,
    host_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    city VARCHAR(100) NOT NULL,
    locality VARCHAR(150) NOT NULL,
    monthly_rent INT NOT NULL,
    security_deposit INT NOT NULL,
    bedrooms INT NOT NULL,
    bathrooms INT NOT NULL,
    room_type VARCHAR(40) NOT NULL CHECK (room_type IN ('Private Room', 'Shared Room', 'Entire Shared Flat')),
    furnishing VARCHAR(40) NOT NULL CHECK (furnishing IN ('Fully Furnished', 'Semi-Furnished', 'Unfurnished')),
    amenities JSON NOT NULL,
    available_from DATE NOT NULL,
    gender_preference VARCHAR(40) NOT NULL,
    current_occupants INT NOT NULL DEFAULT 1,
    roommate_requirements TEXT NOT NULL,
    house_rules JSON NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_demo_sample BOOLEAN NOT NULL DEFAULT TRUE,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    status VARCHAR(24) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'removed')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_properties_city_rent ON properties(city, monthly_rent);

-- 11. PropertyImages (Gallery Images for Property Listings)
CREATE TABLE property_images (
    id VARCHAR(64) PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0
);
CREATE INDEX idx_property_images_prop ON property_images(property_id);

-- 12. SavedProperties (Bookmarked Room Listings)
CREATE TABLE saved_properties (
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    property_id VARCHAR(64) NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, property_id)
);

-- 13. SavedProfiles (Bookmarked Potential Roommates)
CREATE TABLE saved_profiles (
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    saved_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, saved_user_id)
);

-- 14. Reviews (Post-Move Roommate & Shared Living Feedback)
CREATE TABLE reviews (
    id VARCHAR(64) PRIMARY KEY,
    reviewer_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewee_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    lived_together_months INT NOT NULL DEFAULT 6,
    comment TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 15. Reports (Trust & Safety Reports for Profiles and Listings)
CREATE TABLE reports (
    id VARCHAR(64) PRIMARY KEY,
    reporter_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    reported_property_id VARCHAR(64) REFERENCES properties(id) ON DELETE SET NULL,
    reason VARCHAR(120) NOT NULL,
    details TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 16. Verifications (Email, Phone & Optional Gov-ID Verification Audit Log)
CREATE TABLE verifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verification_type VARCHAR(32) NOT NULL CHECK (verification_type IN ('email', 'phone', 'gov_id')),
    provider VARCHAR(64) NOT NULL,
    status VARCHAR(24) NOT NULL CHECK (status IN ('pending', 'verified', 'rejected')),
    verified_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 17. SharedExpenses (Shared Living Dashboard: Rent, Utilities, Groceries)
CREATE TABLE shared_expenses (
    id VARCHAR(64) PRIMARY KEY,
    household_id VARCHAR(64) NOT NULL,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(40) NOT NULL CHECK (category IN ('Rent', 'Electricity & Wi-Fi', 'Groceries', 'Housekeeper', 'Maintenance')),
    total_amount INT NOT NULL,
    paid_by_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    split_type VARCHAR(24) NOT NULL CHECK (split_type IN ('equal', 'custom')),
    custom_split_json JSON,
    due_date DATE NOT NULL,
    is_settled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 18. CleaningSchedules (Shared Living Dashboard: Chores & Household Reminders)
CREATE TABLE cleaning_schedules (
    id VARCHAR(64) PRIMARY KEY,
    household_id VARCHAR(64) NOT NULL,
    task_name VARCHAR(150) NOT NULL,
    area VARCHAR(64) NOT NULL,
    assigned_to_user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    frequency VARCHAR(32) NOT NULL CHECK (frequency IN ('Daily', 'Alternate Days', 'Weekly', 'Monthly')),
    next_due_date DATE NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE
);

-- 19. Notifications (In-App Activity & Bill Alerts)
CREATE TABLE notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(40) NOT NULL CHECK (notification_type IN ('like', 'match', 'message', 'listing_saved', 'property_alert', 'profile_completion', 'bill_reminder')),
    title VARCHAR(160) NOT NULL,
    body TEXT NOT NULL,
    related_entity_id VARCHAR(64),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
