CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(120),
    date_of_birth DATE,
    age INT CHECK (age IS NULL OR age >= 18),
    gender VARCHAR(32),
    preferred_roommate_gender VARCHAR(32),
    current_city VARCHAR(100),
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
    gov_id_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (account_status IN ('active', 'suspended', 'deleted')),
    last_seen_at TIMESTAMPTZ DEFAULT NOW(),
    show_online_status BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_city ON public.users(current_city);
CREATE INDEX idx_users_status ON public.users(account_status);

-- Create the public user row whenever Supabase Auth creates an account.

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.users (id, full_name)
    VALUES (NEW.id, NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''));
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- 2. Extended profile.
CREATE TABLE public.user_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    occupation VARCHAR(120) NOT NULL,
    organization VARCHAR(150),
    preferred_locality VARCHAR(150) NOT NULL,
    monthly_budget_min INT NOT NULL CHECK (monthly_budget_min >= 0),
    monthly_budget_max INT NOT NULL CHECK (monthly_budget_max >= monthly_budget_min),
    move_in_date VARCHAR(64) NOT NULL,
    bio TEXT NOT NULL,
    about_me TEXT,
    what_im_looking_for TEXT,
    interests JSONB NOT NULL DEFAULT '[]'::jsonb,
    lifestyle_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    privacy_hide_smoking_drinking BOOLEAN NOT NULL DEFAULT FALSE,
    privacy_hide_last_seen BOOLEAN NOT NULL DEFAULT FALSE,
    has_room BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. All 55 lifestyle questionnaire responses.
CREATE TABLE public.lifestyle_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    q1_chronotype VARCHAR(64), q2_daily_routine VARCHAR(64),
    q3_time_at_home VARCHAR(64), q4_social_level VARCHAR(64),
    q5_personal_space VARCHAR(64), q6_smoking VARCHAR(64),
    q7_comfortable_smoker VARCHAR(64), q8_drinking VARCHAR(64),
    q9_comfortable_drinker VARCHAR(64), q10_has_pets VARCHAR(64),
    q11_comfortable_pets VARCHAR(64), q12_cleanliness_level VARCHAR(64),
    q13_cleaning_frequency VARCHAR(64), q14_dishes_in_sink VARCHAR(64),
    q15_cleaning_schedule_pref VARCHAR(64), q16_organization_style VARCHAR(64),
    q17_food_preference VARCHAR(64), q18_cooking_frequency VARCHAR(64),
    q19_share_groceries VARCHAR(64), q20_kitchen_expense_split VARCHAR(64),
    q21_comfortable_nonveg_cooking VARCHAR(64), q22_invite_friends_freq VARCHAR(64),
    q23_overnight_guests VARCHAR(64), q24_partner_visiting VARCHAR(64),
    q25_house_parties VARCHAR(64), q26_home_privacy_expectation VARCHAR(64),
    q27_personality_type VARCHAR(64), q28_conflict_handling VARCHAR(64),
    q29_roommate_relationship_pref VARCHAR(64), q30_biggest_pet_peeve TEXT,
    q31_non_negotiable TEXT, q32_ideal_roommate_sentence TEXT,
    q33_sleep_time VARCHAR(64), q34_wake_time VARCHAR(64),
    q35_music_at_home VARCHAR(64), q36_comfortable_late_night_work VARCHAR(64),
    q37_monthly_rent_budget VARCHAR(64), q38_security_deposit_pref VARCHAR(64),
    q39_utility_bill_split VARCHAR(64), q40_hire_housekeeper VARCHAR(64),
    q41_rent_payment_method VARCHAR(64), q42_accommodation_type VARCHAR(64),
    q43_bathroom_pref VARCHAR(64), q44_furnishing_pref VARCHAR(64),
    q45_preferred_amenities JSONB, q46_location_commute VARCHAR(120),
    q47_planned_move_time VARCHAR(64), q48_expected_stay_duration VARCHAR(64),
    q49_ideal_sunday TEXT, q50_spend_money_on TEXT, q51_apartment_must_have TEXT,
    q52_instantly_annoys_me TEXT, q53_perfect_movie_night TEXT,
    q54_if_we_disagree TEXT, q55_home_vibe TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Roommate preferences and dealbreakers.
CREATE TABLE public.roommate_preferences (
    user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    dealbreaker_no_smoking BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_no_drinking BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_vegetarian_only BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_no_pets BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_no_overnight_guests BOOLEAN NOT NULL DEFAULT FALSE,
    dealbreaker_same_gender_only BOOLEAN NOT NULL DEFAULT FALSE,
    preferred_min_age INT NOT NULL DEFAULT 18,
    preferred_max_age INT NOT NULL DEFAULT 40,
    preferred_cities JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (preferred_min_age >= 18 AND preferred_max_age >= preferred_min_age)
);

-- 5. Profile photos.
CREATE TABLE public.user_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_user_photos_user ON public.user_photos(user_id);
-- 6. Likes, super-likes and passes.
CREATE TABLE public.likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    to_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    action_type VARCHAR(20) NOT NULL CHECK (action_type IN ('like', 'super_like', 'pass')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (from_user_id, to_user_id),
    CHECK (from_user_id <> to_user_id)
);
CREATE INDEX idx_likes_to_user ON public.likes(to_user_id, action_type);

-- 7. Mutual matches. Store each pair in canonical UUID order in application code.
CREATE TABLE public.matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_one_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    user_two_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    compatibility_score INT NOT NULL CHECK (compatibility_score BETWEEN 0 AND 100),
    status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'unmatched', 'blocked')),
    matched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_one_id, user_two_id),
    CHECK (user_one_id <> user_two_id)
);
CREATE INDEX idx_matches_u1 ON public.matches(user_one_id);
CREATE INDEX idx_matches_u2 ON public.matches(user_two_id);

-- 8. Conversations.
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
    participant_one_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    participant_two_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    scheduled_call_at TIMESTAMPTZ,
    scheduled_meeting_location VARCHAR(255),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (participant_one_id <> participant_two_id)
);

-- 9. Messages. Server must verify sender is a conversation participant.
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    message_type VARCHAR(24) NOT NULL DEFAULT 'text'
        CHECK (message_type IN ('text', 'image', 'voice_note', 'call_invite', 'meeting_invite')),
    content TEXT NOT NULL,
    attachment_url TEXT,
    voice_duration_sec INT CHECK (voice_duration_sec IS NULL OR voice_duration_sec >= 0),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_messages_conversation ON public.messages(conversation_id, created_at);

-- 10. Property listings.
CREATE TABLE public.properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    city VARCHAR(100) NOT NULL,
    locality VARCHAR(150) NOT NULL,
    monthly_rent INT NOT NULL CHECK (monthly_rent >= 0),
    security_deposit INT NOT NULL CHECK (security_deposit >= 0),
    bedrooms INT NOT NULL CHECK (bedrooms > 0),
    bathrooms INT NOT NULL CHECK (bathrooms > 0),
    room_type VARCHAR(40) NOT NULL CHECK (room_type IN ('Private Room', 'Shared Room', 'Entire Shared Flat')),
    furnishing VARCHAR(40) NOT NULL CHECK (furnishing IN ('Fully Furnished', 'Semi-Furnished', 'Unfurnished')),
    amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
    available_from DATE NOT NULL,
    gender_preference VARCHAR(40) NOT NULL,
    current_occupants INT NOT NULL DEFAULT 1 CHECK (current_occupants >= 0),
    roommate_requirements TEXT NOT NULL,
    house_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_demo_sample BOOLEAN NOT NULL DEFAULT TRUE,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    status VARCHAR(24) NOT NULL DEFAULT 'available'
        CHECK (status IN ('available', 'occupied', 'removed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
CREATE INDEX idx_properties_city_rent ON public.properties(city, monthly_rent);

-- 11. Property images.
CREATE TABLE public.property_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0
);
CREATE INDEX idx_property_images_prop ON public.property_images(property_id);

-- 12. Saved properties.
CREATE TABLE public.saved_properties (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, property_id)
);

-- 13. Saved profiles.
CREATE TABLE public.saved_profiles (
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    saved_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, saved_user_id),
    CHECK (user_id <> saved_user_id)
);

-- 14. Roommate reviews.
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    lived_together_months INT NOT NULL DEFAULT 6 CHECK (lived_together_months >= 0),
    comment TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (reviewer_id <> reviewee_id)
);

-- 15. Trust and safety reports.
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    reported_property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
    reason VARCHAR(120) NOT NULL,
    details TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (reported_user_id IS NOT NULL OR reported_property_id IS NOT NULL)
);

-- 16. Verification audit log. Actual identity checks require a trusted provider.
CREATE TABLE public.verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    verification_type VARCHAR(32) NOT NULL CHECK (verification_type IN ('email', 'phone', 'gov_id')),
    provider VARCHAR(64) NOT NULL,
    status VARCHAR(24) NOT NULL CHECK (status IN ('pending', 'verified', 'rejected')),
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- 17-18. Households and membership, required by shared expenses and chores.
CREATE TABLE public.households (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    created_by_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.household_members (
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    member_role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (member_role IN ('owner', 'member')),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (household_id, user_id)
);
CREATE INDEX idx_household_members_user ON public.household_members(user_id);

-- 19. Shared expenses.
CREATE TABLE public.shared_expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    category VARCHAR(40) NOT NULL
        CHECK (category IN ('Rent', 'Electricity & Wi-Fi', 'Groceries', 'Housekeeper', 'Maintenance')),
    total_amount INT NOT NULL CHECK (total_amount >= 0),
    paid_by_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
    split_type VARCHAR(24) NOT NULL CHECK (split_type IN ('equal', 'custom')),
    custom_split_json JSONB,
    due_date DATE NOT NULL,
    is_settled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_shared_expenses_household ON public.shared_expenses(household_id);

-- 20. Cleaning schedules.
CREATE TABLE public.cleaning_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    task_name VARCHAR(150) NOT NULL,
    area VARCHAR(64) NOT NULL,
    assigned_to_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    frequency VARCHAR(32) NOT NULL CHECK (frequency IN ('Daily', 'Alternate Days', 'Weekly', 'Monthly')),
    next_due_date DATE NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_cleaning_schedules_household ON public.cleaning_schedules(household_id);
-- 21. Notifications.
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    notification_type VARCHAR(40) NOT NULL
        CHECK (notification_type IN ('like', 'match', 'message', 'listing_saved', 'property_alert', 'profile_completion', 'bill_reminder')),
    title VARCHAR(160) NOT NULL,
    body TEXT NOT NULL,
    related_entity_id UUID,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, is_read);

-- Enable Row Level Security on every application table.
-- No permissive client policies are created yet. The API server will use the
-- service-role key on the server only and enforce per-user authorization.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifestyle_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roommate_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cleaning_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Keep public schema access closed to anon/authenticated until reviewed policies
-- are added. The service_role key bypasses RLS and must remain server-side.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
