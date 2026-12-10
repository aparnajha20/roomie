export type QuizAnswers = Record<string, string | string[]>;

export interface Dealbreakers {
  noSmoking: boolean;
  noDrinking: boolean;
  vegetarianOnly: boolean;
  noPets: boolean;
  noOvernightGuests: boolean;
  sameGenderOnly: boolean;
}

export interface PrivacySettings {
  hideSmokingDrinking: boolean;
  hideLastSeen: boolean;
  hideExactMoveDate: boolean;
  hideDealbreakersPublicly: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  age: number;
  dateOfBirth: string;
  gender: 'Female' | 'Male' | 'Non-binary';
  preferredRoommateGender: 'Female' | 'Male' | 'Any';
  currentCity: string;
  preferredLocality: string;
  occupation: string;
  organization: string;
  monthlyBudgetMin: number;
  monthlyBudgetMax: number;
  moveInDate: string;
  bio: string;
  aboutMe: string;
  whatImLookingFor: string;
  photos: string[];
  interests: string[];
  lifestyleTags: string[];
  quizAnswers: QuizAnswers;
  dealbreakers: Dealbreakers;
  privacy: PrivacySettings;
  emailVerified: boolean;
  phoneVerified: boolean;
  govIdVerified: boolean;
  role: 'user' | 'admin';
  accountStatus: 'active' | 'suspended';
  isDemoSample?: boolean;
  online: boolean;
  lastSeen: string;
  hasRoom: boolean;
}

export interface CategoryBreakdown {
  budget: number;        // Weight: 25%
  lifestyle: number;     // Weight: 25%
  cleanliness: number;   // Weight: 15%
  sleep: number;         // Weight: 10%
  social: number;        // Weight: 10%
  personality: number;   // Weight: 10%
  food: number;          // Weight: 5%
}

export interface CompatibilityReport {
  overallScore: number;
  breakdown: CategoryBreakdown;
  matchingPoints: string[];
  conflictingPoints: string[];
  dealbreakerTriggered: boolean;
  dealbreakerReasons: string[];
  summaryText: string;
  discussionPrompts: string[];
}

export interface PropertyListing {
  id: string;
  hostUserId: string;
  hostName: string;
  hostAvatar: string;
  hostVerified: boolean;
  title: string;
  city: string;
  locality: string;
  monthlyRent: number;
  securityDeposit: number;
  bedrooms: number;
  bathrooms: number;
  roomType: 'Private Room' | 'Shared Room' | 'Entire Shared Flat';
  furnishing: 'Fully Furnished' | 'Semi-Furnished' | 'Unfurnished';
  amenities: string[];
  photos: string[];
  availableFrom: string;
  genderPreference: 'Female Only' | 'Male Only' | 'Any Gender';
  currentOccupants: number;
  roommateRequirements: string;
  houseRules: string[];
  isVerified: boolean;
  isDemoSample: boolean;
  coordinates: { lat: number; lng: number };
  status: 'available' | 'occupied' | 'removed';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  type: 'text' | 'image' | 'voice_note' | 'call_invite' | 'meeting_invite';
  content: string;
  attachmentUrl?: string;
  voiceDurationSec?: number;
  timestamp: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  partnerId: string;
  matchedAt: string;
  compatibilityScore: number;
  messages: ChatMessage[];
  scheduledCall?: string;
  scheduledMeeting?: string;
}

export interface SharedExpense {
  id: string;
  splitAccountId?: string;
  title: string;
  category: 'Rent' | 'Electricity & Wi-Fi' | 'Groceries' | 'Housekeeper' | 'Maintenance';
  totalAmount: number;
  paidByUserId: string;
  paidByName: string;
  splitType: 'equal' | 'custom';
  yourShare: number;
  roommateShare: number;
  dueDate: string;
  isSettled: boolean;
}

export interface SplitSettlementRecord {
  id: string;
  date: string;
  description: string;
  amount: number;
  fromName: string;
  toName: string;
  method: string;
}

export interface SplitAccount {
  id: string;
  accountName: string;
  accountHandle: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar: string;
  city: string;
  locality: string;
  yourUpiId: string;
  partnerUpiId: string;
  defaultYourSplitPct: number;
  monthlyRentTotal: number;
  autoSettleDay: number;
  sharedPoolBalance: number;
  createdAt: string;
  status: 'active' | 'paused';
  settlements: SplitSettlementRecord[];
}

export interface CleaningTask {
  id: string;
  taskName: string;
  area: string;
  assignedTo: string;
  frequency: 'Daily' | 'Alternate Days' | 'Weekly';
  nextDue: string;
  completed: boolean;
}

export interface HouseholdReminder {
  id: string;
  title: string;
  date: string;
  type: 'bill' | 'maintenance' | 'shopping' | 'event';
  done: boolean;
}

export interface AppNotification {
  id: string;
  type: 'like' | 'match' | 'message' | 'listing_saved' | 'property_alert' | 'profile_completion' | 'bill_reminder';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  actionTab?: string;
}

export interface SafetyReport {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'profile' | 'property';
  targetId: string;
  targetName: string;
  reason: string;
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}
