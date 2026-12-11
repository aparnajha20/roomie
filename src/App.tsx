import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  Compass,
  Building2,
  Heart,
  MessageSquare,
  User,
  Sliders,
  Bookmark,
  Sparkles,
  Users,
  ShieldAlert,
  Bell,
  LogOut,
  CheckCircle2,
  ArrowRight,
  Calendar,
  MapPin,
  Landmark,
} from 'lucide-react';
import {
  AppNotification,
  ChatMessage,
  CleaningTask,
  Conversation,
  Dealbreakers,
  HouseholdReminder,
  PrivacySettings,
  PropertyListing,
  SafetyReport,
  SharedExpense,
  SplitAccount,
  UserProfile,
} from './types/roomie';
import {
  DEFAULT_CURRENT_USER,
  DEMO_PROFILES,
  DEMO_PROPERTIES,
  INITIAL_CLEANING_TASKS,
  INITIAL_REMINDERS,
  INITIAL_SHARED_EXPENSES,
} from './data/demoData';

const SAMPLE_GUIDE_PROFILES: UserProfile[] = DEMO_PROFILES.slice(0, 4).map((p) => ({
  ...p,
  isDemoSample: true,
}));
import { QUIZ_QUESTIONS } from './data/quizQuestions';
import { calculateCompatibility } from './lib/compatibilityEngine';
import {
  findAccountByEmailOrPhone,
  getRegisteredAccounts,
  StoredAccountRecord,
  syncAccountsFromSupabase,
  syncUpdatedProfileToAccountStore,
} from './lib/authStore';
import {
  checkSupabaseConnection,
  clearOldSupabaseAccountsOnce,
  fetchPropertiesFromSupabase,
  insertPropertyToSupabase,
  SupabaseStatus,
} from './lib/supabaseClient';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { PersonalityQuizView } from './components/PersonalityQuizView';
import { DiscoverRoommatesView } from './components/DiscoverRoommatesView';
import { RoomsDiscoveryView } from './components/RoomsDiscoveryView';
import { MessagesView } from './components/MessagesView';
import { RoomieAIView } from './components/RoomieAIView';
import { SharedLivingView } from './components/SharedLivingView';
import { AdminPanelView, MyProfileView } from './components/MyProfileAndAdminView';
import { LightDismissDialog } from './components/LightDismissDialog';
import { SplitAccountModal } from './components/SplitAccountModal';

export type DashboardTab =
  | 'overview'
  | 'discover'
  | 'rooms'
  | 'matches'
  | 'messages'
  | 'profile'
  | 'quiz'
  | 'saved-profiles'
  | 'saved-rooms'
  | 'roomie-ai'
  | 'shared-living'
  | 'admin';

const STORAGE_KEY = 'roomie_platform_clean_v3';
const SESSION_KEY = 'roomie_active_session_v1';

const DEMO_PROFILE_IDS = new Set([
  'user-me',
  'user-current',
  'user-rohan',
  'user-ananya',
  'user-kabir',
  'user-meera',
  'user-dev',
  'user-sanya',
]);

interface SavedSessionMeta {
  email: string;
  id: string;
  activeTab?: DashboardTab;
  profileBackup?: UserProfile;
}

const isDemoPlaceholderUser = (user?: UserProfile | null): boolean => {
  if (!user) return true;
  const email = (user.email || '').trim().toLowerCase();
  return (
    DEMO_PROFILE_IDS.has(user.id) ||
    !email ||
    email === 'aarav.sharma@roomie.in' ||
    email.endsWith('@demo.roomie.in')
  );
};

const readSavedSessionMeta = (): SavedSessionMeta | null => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSessionMeta;
    if (parsed?.email && parsed?.id) return parsed;
  } catch {
    // Ignore storage parse error
  }
  return null;
};

const writeSavedSessionMeta = (user: UserProfile, activeTab?: DashboardTab) => {
  if (isDemoPlaceholderUser(user)) return;
  const cleanProfile: UserProfile = {
    ...user,
    isDemoSample: false,
  };
  const compactBackup: UserProfile = {
    ...cleanProfile,
    photos: cleanProfile.photos.slice(0, 1),
  };
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        email: cleanProfile.email,
        id: cleanProfile.id,
        activeTab,
        profileBackup: compactBackup,
      })
    );
  } catch {
    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          email: cleanProfile.email,
          id: cleanProfile.id,
          activeTab,
          profileBackup: {
            ...compactBackup,
            photos: compactBackup.photos.filter((p) => !p.startsWith('data:')),
          },
        })
      );
    } catch {
      // Ignore storage errors
    }
  }
};

const clearSavedSessionMeta = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
};

const readInitialAuthBundle = () => {
  const sessionMeta = readSavedSessionMeta();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const savedUser: UserProfile | undefined = parsed.currentUser;
      const validSavedUser =
        savedUser && !isDemoPlaceholderUser(savedUser)
          ? { ...savedUser, isDemoSample: false }
          : null;

      if (validSavedUser && (parsed.isAuthenticated === true || sessionMeta?.email)) {
        return {
          isAuthenticated: true,
          currentUser: validSavedUser,
          activeTab: sessionMeta?.activeTab || ('overview' as DashboardTab),
          parsed,
        };
      }
      if (sessionMeta?.email) {
        const storedAcc = findAccountByEmailOrPhone(sessionMeta.email);
        const restored =
          storedAcc && !isDemoPlaceholderUser(storedAcc.profile)
            ? { ...storedAcc.profile, isDemoSample: false }
            : sessionMeta.profileBackup && !isDemoPlaceholderUser(sessionMeta.profileBackup)
              ? { ...sessionMeta.profileBackup, isDemoSample: false }
              : null;
        if (restored) {
          return {
            isAuthenticated: true,
            currentUser: restored,
            activeTab: sessionMeta.activeTab || ('overview' as DashboardTab),
            parsed,
          };
        }
      }
      return {
        isAuthenticated: false,
        currentUser: validSavedUser || DEFAULT_CURRENT_USER,
        activeTab: 'overview' as DashboardTab,
        parsed,
      };
    }
  } catch {
    // Ignore storage parse error
  }

  if (sessionMeta?.email) {
    const storedAcc = findAccountByEmailOrPhone(sessionMeta.email);
    const restored =
      storedAcc && !isDemoPlaceholderUser(storedAcc.profile)
        ? { ...storedAcc.profile, isDemoSample: false }
        : sessionMeta.profileBackup && !isDemoPlaceholderUser(sessionMeta.profileBackup)
          ? { ...sessionMeta.profileBackup, isDemoSample: false }
          : null;
    if (restored) {
      return {
        isAuthenticated: true,
        currentUser: restored,
        activeTab: sessionMeta.activeTab || ('overview' as DashboardTab),
        parsed: null,
      };
    }
  }

  return {
    isAuthenticated: false,
    currentUser: DEFAULT_CURRENT_USER,
    activeTab: 'overview' as DashboardTab,
    parsed: null,
  };
};

export function App() {
  const initialBundleRef = useRef<ReturnType<typeof readInitialAuthBundle> | null>(null);
  if (!initialBundleRef.current) {
    initialBundleRef.current = readInitialAuthBundle();
  }
  const hasMountedRef = useRef(false);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    initialBundleRef.current.isAuthenticated
  );
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialBundleRef.current.activeTab);

  // Core Persistent Application State
  const [currentUser, setCurrentUser] = useState<UserProfile>(
    initialBundleRef.current.currentUser
  );
  const parsedInit = initialBundleRef.current.parsed;
  const [candidates, setCandidates] = useState<UserProfile[]>(SAMPLE_GUIDE_PROFILES);
  const [properties, setProperties] = useState<PropertyListing[]>(
    parsedInit?.properties || DEMO_PROPERTIES
  );
  const [likedIds, setLikedIds] = useState<string[]>(
    Array.isArray(parsedInit?.likedIds)
      ? parsedInit.likedIds.filter((id: string) => !DEMO_PROFILE_IDS.has(id))
      : []
  );
  const [superLikedIds, setSuperLikedIds] = useState<string[]>([]);
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [savedProfileIds, setSavedProfileIds] = useState<string[]>(
    Array.isArray(parsedInit?.savedProfileIds)
      ? parsedInit.savedProfileIds.filter((id: string) => !DEMO_PROFILE_IDS.has(id))
      : []
  );
  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>(
    parsedInit?.savedPropertyIds || ['prop-1', 'prop-2']
  );
  const [conversations, setConversations] = useState<Conversation[]>(
    Array.isArray(parsedInit?.conversations)
      ? parsedInit.conversations.filter(
          (conv: Conversation) => !DEMO_PROFILE_IDS.has(conv.partnerId)
        )
      : []
  );
  const [activeChatPartnerId, setActiveChatPartnerId] = useState<string | null>(null);
  const [aiTargetCandidateId, setAiTargetCandidateId] = useState<string | null>(null);
  const [sharedExpenses, setSharedExpenses] = useState<SharedExpense[]>(INITIAL_SHARED_EXPENSES);
  const [splitAccounts, setSplitAccounts] = useState<SplitAccount[]>(
    Array.isArray(parsedInit?.splitAccounts)
      ? parsedInit.splitAccounts.filter((acc: SplitAccount) => !DEMO_PROFILE_IDS.has(acc.partnerId))
      : []
  );
  const [activeSplitAccountId, setActiveSplitAccountId] = useState<string>(
    !DEMO_PROFILE_IDS.has(parsedInit?.activeSplitAccountId || '')
      ? parsedInit?.activeSplitAccountId || ''
      : ''
  );
  const [splitModalOpen, setSplitModalOpen] = useState<boolean>(false);
  const [splitModalInitialPartner, setSplitModalInitialPartner] = useState<UserProfile | null>(null);
  const [cleaningTasks, setCleaningTasks] = useState<CleaningTask[]>(INITIAL_CLEANING_TASKS);
  const [reminders, setReminders] = useState<HouseholdReminder[]>(INITIAL_REMINDERS);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);

  // Overlays
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseStatus & { checked?: boolean }>({
    connected: true,
    tablesReady: false,
    checked: false,
    projectUrl: 'https://lxeicoielsdvbrifepfw.supabase.co',
  });
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [newMatchModalUser, setNewMatchModalUser] = useState<UserProfile | null>(null);
  const [reportModalTarget, setReportModalTarget] = useState<{
    id: string;
    name: string;
    type: 'profile' | 'property';
  } | null>(null);
  const [reportReason, setReportReason] = useState('Suspicious / Broker Account');
  const [reportDetails, setReportDetails] = useState('');

  // Load real registered user accounts first, followed by 4 sample profiles for onboarding clarity
  const refreshCandidatesWithRealAccounts = (accountsOverride?: StoredAccountRecord[]) => {
    const sourceAccounts = accountsOverride || getRegisteredAccounts();
    const seenEmails = new Set<string>();
    const realProfiles = sourceAccounts
      .map((acc) => ({
        ...acc.profile,
        isDemoSample: false,
      }))
      .filter((p) => {
        if (isDemoPlaceholderUser(p)) return false;
        const key = p.email.toLowerCase();
        if (seenEmails.has(key)) return false;
        seenEmails.add(key);
        return true;
      });
    const sampleExtras = SAMPLE_GUIDE_PROFILES.filter(
      (s) => !seenEmails.has(s.email.toLowerCase())
    );
    setCandidates([...realProfiles, ...sampleExtras]);
  };

  const pullLatestRealProfiles = async () => {
    const merged = await syncAccountsFromSupabase();
    refreshCandidatesWithRealAccounts(merged);
  };

  const recheckAndSyncSupabase = async () => {
    const status = await checkSupabaseConnection();
    setSupabaseStatus({ ...status, checked: true });
    if (status.tablesReady) {
      if (isAuthenticated && !isDemoPlaceholderUser(currentUser)) {
        syncUpdatedProfileToAccountStore(currentUser);
      }
      await pullLatestRealProfiles();
    }
  };

  // Load saved state from localStorage & sync with Supabase
  useEffect(() => {
    try {
      const sessionMeta = readSavedSessionMeta();
      clearOldSupabaseAccountsOnce().then(() => {
        checkSupabaseConnection().then((status) => {
          setSupabaseStatus({ ...status, checked: true });
          if (status.tablesReady && sessionMeta?.email) {
            const localMatch = findAccountByEmailOrPhone(sessionMeta.email);
            if (localMatch && !isDemoPlaceholderUser(localMatch.profile)) {
              syncUpdatedProfileToAccountStore(localMatch.profile);
            }
          }
        });
        syncAccountsFromSupabase().then((merged) => {
          refreshCandidatesWithRealAccounts(merged);
          if (sessionMeta?.email) {
            const matchedAcc =
              merged.find((a) => a.email.toLowerCase() === sessionMeta.email.toLowerCase()) ||
              findAccountByEmailOrPhone(sessionMeta.email);
            if (matchedAcc && !isDemoPlaceholderUser(matchedAcc.profile)) {
              setCurrentUser((prev) =>
                isDemoPlaceholderUser(prev)
                  ? { ...matchedAcc.profile, isDemoSample: false }
                  : prev
              );
              setIsAuthenticated(true);
            }
          }
        });
      });
      refreshCandidatesWithRealAccounts();
      fetchPropertiesFromSupabase().then((remoteProps) => {
        if (remoteProps.length > 0) {
          setProperties((prev) => {
            const ids = new Set(remoteProps.map((p) => p.id));
            return [...remoteProps, ...prev.filter((p) => !ids.has(p.id))];
          });
        }
      });
    } catch {
      // Ignore storage parse error
    }
  }, []);

  // Keep real user profiles synced when switching views or returning to the tab
  useEffect(() => {
    if (!isAuthenticated) return;
    if (
      activeTab === 'discover' ||
      activeTab === 'overview' ||
      activeTab === 'matches' ||
      activeTab === 'messages' ||
      activeTab === 'roomie-ai' ||
      activeTab === 'admin'
    ) {
      void pullLatestRealProfiles();
    }
  }, [isAuthenticated, activeTab]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const onFocus = () => {
      void pullLatestRealProfiles();
    };
    window.addEventListener('focus', onFocus);
    const intervalId = window.setInterval(() => {
      void pullLatestRealProfiles();
    }, 20000);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(intervalId);
    };
  }, [isAuthenticated]);

  // Save state to localStorage on updates and sync to account store
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    try {
      if (isAuthenticated && !isDemoPlaceholderUser(currentUser)) {
        writeSavedSessionMeta(currentUser, activeTab);
        syncUpdatedProfileToAccountStore(currentUser);
        refreshCandidatesWithRealAccounts();
      }
      const payload = {
        isAuthenticated,
        currentUser,
        likedIds,
        savedProfileIds,
        savedPropertyIds,
        properties,
        conversations,
        splitAccounts,
        activeSplitAccountId,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Fallback if uploaded base64 photos exceed localStorage quota
        const lightProperties = properties.map((p) => ({
          ...p,
          photos: p.photos.filter((src) => !src.startsWith('data:')).slice(0, 3),
        }));
        const lightUser = {
          ...currentUser,
          photos: currentUser.photos.slice(0, 2),
        };
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...payload,
            currentUser: lightUser,
            properties: lightProperties,
          })
        );
      }
    } catch {
      // Ignore quota errors (session meta key keeps auth alive)
    }
  }, [
    isAuthenticated,
    activeTab,
    currentUser,
    likedIds,
    savedProfileIds,
    savedPropertyIds,
    properties,
    conversations,
    splitAccounts,
    activeSplitAccountId,
  ]);

  // Modern Web Guidance (`validate-input-after-interaction`): Sync `aria-invalid` and `aria-describedby` with `:user-invalid`
  useEffect(() => {
    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncAria = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches('input, select, textarea')) return;
      try {
        const invalid = target.matches(':user-invalid');
        target.setAttribute('aria-invalid', invalid ? 'true' : 'false');
        linkError(target, invalid);
      } catch {
        // Fallback if selector(:user-invalid) unsupported
      }
    };

    const handleBlur = (e: Event) => syncAria(e.target);
    const handleInput = (e: Event) => syncAria(e.target);
    document.addEventListener('blur', handleBlur, true);
    document.addEventListener('input', handleInput, true);
    return () => {
      document.removeEventListener('blur', handleBlur, true);
      document.removeEventListener('input', handleInput, true);
    };
  }, []);

  const pushNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    setNotifications((prev) => [
      {
        ...notif,
        id: `notif-${Date.now()}`,
        timestamp: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleSuccessAuth = (authenticatedProfile: UserProfile, isNewSignup: boolean) => {
    const nextTab: DashboardTab = isNewSignup ? 'quiz' : 'overview';
    writeSavedSessionMeta(authenticatedProfile, nextTab);
    setCurrentUser(authenticatedProfile);
    refreshCandidatesWithRealAccounts();
    setAuthModalOpen(false);
    setIsAuthenticated(true);
    setActiveTab(nextTab);
  };

  const handleSwipe = (targetId: string, action: 'like' | 'super_like' | 'pass') => {
    if (action === 'pass') {
      setPassedIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
      return;
    }

    if (action === 'super_like') {
      setSuperLikedIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    } else {
      setLikedIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    }

    const targetProfile = candidates.find((c) => c.id === targetId);
    if (!targetProfile) return;

    const report = calculateCompatibility(currentUser, targetProfile);

    // Ensure a conversation exists on mutual match
    setConversations((prev) => {
      if (prev.some((c) => c.partnerId === targetId)) return prev;
      return [
        {
          id: `conv-${targetId}`,
          partnerId: targetId,
          matchedAt: 'Just now',
          compatibilityScore: report.overallScore,
          messages: [
            {
              id: `msg-${Date.now()}`,
              conversationId: `conv-${targetId}`,
              senderId: targetId,
              type: 'text',
              content: `Hey ${currentUser.fullName.split(' ')[0]}! Excited we matched at ${
                report.overallScore
              }% compatibility in ${targetProfile.currentCity}! 👋`,
              timestamp: 'Just now',
              isRead: false,
            },
          ],
        },
        ...prev,
      ];
    });

    setNewMatchModalUser(targetProfile);
    pushNotification({
      type: 'match',
      title: `New ${report.overallScore}% Match with ${targetProfile.fullName}!`,
      body: `You both matched in ${targetProfile.currentCity}. Say hi or plan a coffee meetup!`,
      actionTab: 'messages',
    });
  };

  const handleSendMessage = (
    partnerId: string,
    msg: Omit<ChatMessage, 'id' | 'conversationId' | 'timestamp' | 'isRead'>
  ) => {
    const partner = candidates.find((c) => c.id === partnerId);
    const compScore = partner ? calculateCompatibility(currentUser, partner).overallScore : 90;

    setConversations((prev) => {
      const existing = prev.find((c) => c.partnerId === partnerId);
      const newMsg: ChatMessage = {
        ...msg,
        id: `m-${Date.now()}`,
        conversationId: existing ? existing.id : `conv-${partnerId}`,
        timestamp: 'Just now',
        isRead: true,
      };

      if (existing) {
        return prev.map((c) =>
          c.partnerId === partnerId
            ? {
                ...c,
                scheduledCall:
                  msg.type === 'call_invite' ? 'Tomorrow, 7:30 PM IST (Video Intro)' : c.scheduledCall,
                messages: [...c.messages, newMsg],
              }
            : c
        );
      }

      return [
        {
          id: `conv-${partnerId}`,
          partnerId,
          matchedAt: 'Today',
          compatibilityScore: compScore,
          messages: [newMsg],
        },
        ...prev,
      ];
    });
  };

  const openChatWithPartner = (partnerId: string) => {
    const targetProfile = candidates.find((c) => c.id === partnerId);
    if (targetProfile) {
      const compScore = calculateCompatibility(currentUser, targetProfile).overallScore;
      setConversations((prev) => {
        if (prev.some((c) => c.partnerId === partnerId)) return prev;
        return [
          {
            id: `conv-${partnerId}`,
            partnerId,
            matchedAt: 'Just now',
            compatibilityScore: compScore,
            messages: [
              {
                id: `msg-intro-${Date.now()}`,
                conversationId: `conv-${partnerId}`,
                senderId: partnerId,
                type: 'text',
                content: `Hi ${currentUser.fullName.split(' ')[0]}! We have a ${compScore}% compatibility match in ${targetProfile.currentCity}. Feel free to ask about move-in dates or flat preferences.`,
                timestamp: 'Just now',
                isRead: false,
              },
            ],
          },
          ...prev,
        ];
      });
    }
    setActiveChatPartnerId(partnerId);
    setActiveTab('messages');
  };

  const handleSubmitSafetyReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportModalTarget) return;
    setReports((prev) => [
      {
        id: `rep-${Date.now()}`,
        reporterId: currentUser.id,
        reporterName: currentUser.fullName,
        targetType: reportModalTarget.type,
        targetId: reportModalTarget.id,
        targetName: reportModalTarget.name,
        reason: reportReason,
        details: reportDetails.trim() || 'Flagged via Roomie Trust & Safety dialog.',
        status: 'pending',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    setReportModalTarget(null);
    setReportDetails('');
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const matchedProfiles = candidates.filter(
    (c) => likedIds.includes(c.id) || superLikedIds.includes(c.id)
  );
  const recommendedProfiles = candidates.filter(
    (c) =>
      c.id !== currentUser.id &&
      c.email.toLowerCase() !== currentUser.email.toLowerCase()
  );
  const answeredQuizCount = QUIZ_QUESTIONS.filter((q) => Boolean(currentUser.quizAnswers[q.id])).length;
  const quizCompletionPct = Math.round((answeredQuizCount / QUIZ_QUESTIONS.length) * 100);

  if (!isAuthenticated) {
    return (
      <>
        <LandingPage
          profiles={candidates}
          properties={properties}
          onOpenAuth={(mode) => {
            setAuthInitialMode(mode);
            setAuthModalOpen(true);
          }}
          onStartQuizDirect={() => {
            setAuthInitialMode('signup');
            setAuthModalOpen(true);
          }}
          onEnterDiscover={() => {
            setAuthInitialMode('signup');
            setAuthModalOpen(true);
          }}
          onEnterRooms={() => {
            setAuthInitialMode('signup');
            setAuthModalOpen(true);
          }}
        />
        <AuthModal
          open={authModalOpen}
          initialMode={authInitialMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccessAuth={handleSuccessAuth}
        />
      </>
    );
  }

  const sidebarItems: Array<{ id: DashboardTab; label: string; icon: any; badge?: string | number }> = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'discover', label: 'Discover Roommates', icon: Compass },
    { id: 'rooms', label: 'Find Rooms', icon: Building2 },
    { id: 'matches', label: 'My Matches', icon: Heart, badge: matchedProfiles.length },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: conversations.length },
    { id: 'quiz', label: 'Compatibility Quiz', icon: Sliders, badge: `${quizCompletionPct}%` },
    { id: 'roomie-ai', label: 'Roomie AI', icon: Sparkles },
    { id: 'shared-living', label: 'Shared Living', icon: Users },
    { id: 'saved-profiles', label: 'Saved Profiles', icon: Bookmark, badge: savedProfileIds.length },
    { id: 'saved-rooms', label: 'Saved Rooms', icon: Bookmark, badge: savedPropertyIds.length },
    { id: 'profile', label: 'My Profile & Privacy', icon: User },
    { id: 'admin', label: 'Admin Moderation', icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen bg-cream-50 text-charcoal-900 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-cream-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-2.5 text-left group"
              title="Go to Dashboard Overview"
            >
              <img
                src="/roomie-logo.jpg"
                alt="Roomie Logo"
                width="36"
                height="36"
                className="h-9 w-9 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition"
              />
              <div>
                <span className="text-lg font-extrabold tracking-tight text-charcoal-900">Roomie</span>
                <span className="hidden sm:inline-block ml-2 rounded-full bg-lavender-50 px-2.5 py-0.5 text-[10px] font-bold text-lavender-700">
                  {currentUser.currentCity}
                </span>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Supabase Connection Pill */}
            <span
              title={
                supabaseStatus.tablesReady
                  ? `Connected to Supabase (${supabaseStatus.projectUrl})`
                  : supabaseStatus.errorMessage || 'Run database/supabase_setup.sql in Supabase SQL Editor'
              }
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
                !supabaseStatus.checked || (supabaseStatus.connected && supabaseStatus.tablesReady)
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  !supabaseStatus.checked || (supabaseStatus.connected && supabaseStatus.tablesReady)
                    ? 'bg-emerald-500'
                    : 'bg-amber-500'
                }`}
              />
              <span>
                {!supabaseStatus.checked
                  ? 'Checking Supabase...'
                  : supabaseStatus.connected && supabaseStatus.tablesReady
                    ? 'Supabase Live'
                    : 'Supabase Setup Needed'}
              </span>
            </span>

            {/* Quick Quiz Pill */}
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-lavender-50 border border-lavender-200 px-3.5 py-1.5 text-xs font-bold text-lavender-700 hover:bg-lavender-100 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Quiz: {answeredQuizCount}/{QUIZ_QUESTIONS.length} Answered</span>
            </button>

            {/* Notifications Dropdown Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifDropdown((s) => !s);
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                }}
                aria-label="Notifications"
                className="relative rounded-2xl border border-cream-200 bg-cream-50 p-2.5 text-charcoal-700 hover:bg-cream-100 transition"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-coral-500 text-[10px] font-extrabold text-white">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 rounded-3xl border border-cream-200 bg-white p-4 shadow-2xl z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                    <span className="text-xs font-extrabold text-charcoal-900">Activity & Alerts</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifDropdown(false)}
                      className="text-[11px] font-bold text-lavender-600"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          if (n.actionTab) setActiveTab(n.actionTab as DashboardTab);
                          setShowNotifDropdown(false);
                        }}
                        className="w-full rounded-2xl bg-cream-50 p-3 text-left hover:bg-lavender-50 transition space-y-0.5"
                      >
                        <div className="flex justify-between text-[11px] font-bold text-charcoal-900">
                          <span>{n.title}</span>
                          <span className="text-charcoal-400">{n.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-charcoal-600 leading-snug">{n.body}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar & Logout */}
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 rounded-full border border-cream-200 bg-cream-50 pl-1.5 pr-3 py-1 hover:bg-cream-100 transition"
            >
              <img
                src={currentUser.photos[0]}
                alt={currentUser.fullName}
                className="h-7 w-7 rounded-full object-cover"
              />
              <span className="text-xs font-bold text-charcoal-900 hidden sm:inline">
                {currentUser.fullName.split(' ')[0]}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(true)}
              title="Log out"
              className="rounded-2xl border border-cream-200 p-2 text-charcoal-600 hover:bg-coral-50 hover:text-coral-600 transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Sidebar + Content Area */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 pb-24 lg:pb-10">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between rounded-3xl border border-cream-200 bg-white p-4 shadow-soft self-start sticky top-20">
          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
                    active
                      ? 'bg-charcoal-900 text-white shadow-sm'
                      : 'text-charcoal-700 hover:bg-cream-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className={`h-4 w-4 ${active ? 'text-lavender-300' : 'text-charcoal-500'}`} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        active ? 'bg-white/20 text-white' : 'bg-lavender-50 text-lavender-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 rounded-2xl bg-lavender-50/90 border border-lavender-200 p-3.5 text-xs space-y-1.5">
            <p className="font-extrabold text-lavender-900 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
              Smart Match Active
            </p>
            <p className="text-[11px] text-charcoal-600 leading-relaxed">
              Matching you with verified roommates who fit your budget and daily habits.
            </p>
          </div>
        </aside>

        {/* Active View Content */}
        <main className="flex-1 min-w-0">
          {supabaseStatus.checked && (!supabaseStatus.connected || !supabaseStatus.tablesReady) && (
            <div className="mb-5 rounded-3xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
              <div className="space-y-0.5">
                <p className="font-extrabold">
                  Cross-device Supabase profile sync is not active yet
                </p>
                <p className="text-amber-800">
                  {supabaseStatus.errorMessage ||
                    'Run database/supabase_setup.sql in your Supabase SQL Editor so accounts created on one device appear on all other devices.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="https://supabase.com/dashboard/project/lxeicoielsdvbrifepfw/sql/new"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-amber-900 px-3.5 py-2 font-bold text-white hover:bg-amber-800 transition"
                >
                  Open Supabase SQL Editor →
                </a>
                <button
                  type="button"
                  onClick={() => void recheckAndSyncSupabase()}
                  className="rounded-xl border border-amber-400 bg-white px-3.5 py-2 font-bold text-amber-900 hover:bg-amber-100 transition"
                >
                  Retry Sync
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: PERSONALIZED USER DASHBOARD OVERVIEW (Section 14) */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Banner */}
              <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                    Personalized Roomie Dashboard
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
                    Welcome home, {currentUser.fullName.split(' ')[0]} 👋
                  </h1>
                  <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
                    Target Move-in: <strong>{currentUser.moveInDate}</strong> in{' '}
                    <strong>
                      {currentUser.preferredLocality}, {currentUser.currentCity}
                    </strong>{' '}
                    • Budget: ₹{currentUser.monthlyBudgetMin.toLocaleString('en-IN')}–₹
                    {currentUser.monthlyBudgetMax.toLocaleString('en-IN')}/mo
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('discover')}
                    className="rounded-2xl bg-lavender-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-lavender-700 transition"
                  >
                    Discover Roommates →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('rooms')}
                    className="rounded-2xl bg-charcoal-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-lavender-600 transition"
                  >
                    + Rent Out Your Flat / Room
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('quiz')}
                    className="rounded-2xl border border-cream-300 bg-cream-50 px-4 py-2.5 text-xs font-bold text-charcoal-800 hover:bg-cream-100 transition"
                  >
                    Quick 8-Q Quiz
                  </button>
                </div>
              </div>

              {/* Dashboard Widgets Row (Section 14) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="rounded-3xl border border-cream-200 bg-white p-5 text-left shadow-soft hover:border-lavender-400 transition"
                >
                  <span className="text-xs font-bold text-charcoal-500">Profile & Quiz Completion</span>
                  <p className="text-2xl font-extrabold text-lavender-700 mt-1">{quizCompletionPct}%</p>
                  <span className="text-[11px] text-emerald-700 font-semibold">
                    {answeredQuizCount} of {QUIZ_QUESTIONS.length} essentials answered
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('matches')}
                  className="rounded-3xl border border-cream-200 bg-white p-5 text-left shadow-soft hover:border-lavender-400 transition"
                >
                  <span className="text-xs font-bold text-charcoal-500">Mutual Matches & Likes</span>
                  <p className="text-2xl font-extrabold text-coral-500 mt-1">{matchedProfiles.length} Active</p>
                  <span className="text-[11px] text-charcoal-600">
                    {matchedProfiles.length > 0
                      ? `Top match: ${Math.max(
                          ...matchedProfiles.map((m) => calculateCompatibility(currentUser, m).overallScore)
                        )}% compatibility`
                      : 'Like compatible profiles to match'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('saved-rooms')}
                  className="rounded-3xl border border-cream-200 bg-white p-5 text-left shadow-soft hover:border-lavender-400 transition"
                >
                  <span className="text-xs font-bold text-charcoal-500">Saved Rooms & Flats</span>
                  <p className="text-2xl font-extrabold text-charcoal-900 mt-1">{savedPropertyIds.length} Saved</p>
                  <span className="text-[11px] text-charcoal-600">Indiranagar & Koramangala</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('shared-living')}
                  className="rounded-3xl border border-cream-200 bg-white p-5 text-left shadow-soft hover:border-lavender-400 transition"
                >
                  <span className="text-xs font-bold text-charcoal-500">Upcoming Move-In</span>
                  <p className="text-xl font-extrabold text-emerald-700 mt-1">{currentUser.moveInDate}</p>
                  <span className="text-[11px] text-charcoal-600">Shared Living Hub Ready →</span>
                </button>
              </div>

              {/* Recommended Compatible Roommates Widget */}
              <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-charcoal-900">
                      Top Recommended Roommates for You
                    </h2>
                    <p className="text-xs text-charcoal-600">
                      Matched directly from your lifestyle preferences
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('discover')}
                    className="text-xs font-bold text-lavender-600 hover:underline flex items-center gap-1"
                  >
                    <span>See All</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {recommendedProfiles.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {recommendedProfiles.slice(0, 4).map((cand) => {
                      const rep = calculateCompatibility(currentUser, cand);
                      return (
                        <div
                          key={cand.id}
                          className="rounded-2xl border border-cream-200 bg-cream-50/50 p-4 flex flex-col justify-between space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={cand.photos[0]}
                              alt={cand.fullName}
                              loading="lazy"
                              className="h-14 w-14 rounded-2xl object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="inline-block rounded-full bg-lavender-100 px-2.5 py-0.5 text-[10px] font-extrabold text-lavender-700">
                                  {rep.overallScore}% Match
                                </span>
                                {cand.isDemoSample && (
                                  <span className="inline-block rounded-full bg-cream-200 px-2 py-0.5 text-[9px] font-bold text-charcoal-700">
                                    Sample
                                  </span>
                                )}
                              </div>
                              <h3 className="text-sm font-extrabold text-charcoal-900 mt-0.5 truncate">
                                {cand.fullName}, {cand.age}
                              </h3>
                              <p className="text-[11px] text-charcoal-600 truncate">
                                {cand.preferredLocality}, {cand.currentCity}
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-charcoal-700 line-clamp-2">{rep.summaryText}</p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setAiTargetCandidateId(cand.id);
                                setActiveTab('roomie-ai');
                              }}
                              className="flex-1 rounded-xl border border-cream-300 bg-white py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-100"
                            >
                              AI Report
                            </button>
                            <button
                              type="button"
                              onClick={() => openChatWithPartner(cand.id)}
                              className="flex-1 rounded-xl bg-charcoal-900 py-2 text-xs font-bold text-white hover:bg-lavender-600"
                            >
                              Message
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-cream-300 bg-cream-50/60 p-6 text-center space-y-2.5">
                    <p className="text-sm font-bold text-charcoal-900">
                      No other registered profiles yet
                    </p>
                    <p className="text-xs text-charcoal-600 max-w-md mx-auto">
                      Fake sample profiles have been removed. Real verified roommates will appear here as members create accounts on Roomie.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="rounded-xl bg-lavender-600 px-4 py-2 text-xs font-bold text-white hover:bg-lavender-700 transition"
                      >
                        Complete My Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('rooms')}
                        className="rounded-xl border border-cream-300 bg-white px-4 py-2 text-xs font-bold text-charcoal-800 hover:bg-cream-100 transition"
                      >
                        Browse / Post Rooms
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DISCOVER ROOMMATES */}
          {activeTab === 'discover' && (
            <DiscoverRoommatesView
              currentUser={currentUser}
              candidates={candidates}
              likedIds={likedIds}
              superLikedIds={superLikedIds}
              passedIds={passedIds}
              savedProfileIds={savedProfileIds}
              onRefreshProfiles={pullLatestRealProfiles}
              onSwipe={handleSwipe}
              onResetPassed={() => setPassedIds([])}
              onToggleSaveProfile={(id) =>
                setSavedProfileIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              onUpdateDealbreakers={(updated: Partial<Dealbreakers>) =>
                setCurrentUser((prev) => ({
                  ...prev,
                  dealbreakers: { ...prev.dealbreakers, ...updated },
                }))
              }
              onOpenChatWith={openChatWithPartner}
              onOpenReportModal={(id, name, type) => setReportModalTarget({ id, name, type })}
              onAskRoomieAI={(id) => {
                setAiTargetCandidateId(id);
                setActiveTab('roomie-ai');
              }}
            />
          )}

          {/* TAB 3: FIND ROOMS & PROPERTY LISTINGS */}
          {activeTab === 'rooms' && (
            <RoomsDiscoveryView
              currentUser={currentUser}
              properties={properties}
              savedPropertyIds={savedPropertyIds}
              onToggleSaveProperty={(id) =>
                setSavedPropertyIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              onCreateProperty={(newProp) => {
                const created: PropertyListing = {
                  ...newProp,
                  id: `prop-${Date.now()}`,
                  createdAt: 'Just now',
                };
                setProperties((prev) => [created, ...prev]);
                void insertPropertyToSupabase(created);
                pushNotification({
                  type: 'listing_saved',
                  title: 'Room Listing Published!',
                  body: `Your listing "${created.title}" in ${created.city} is now live.`,
                });
              }}
              onContactHost={(hostId) => {
                setActiveChatPartnerId(hostId);
                setActiveTab('messages');
              }}
              onOpenReportModal={(id, name, type) => setReportModalTarget({ id, name, type })}
            />
          )}

          {/* TAB 4: MY MATCHES */}
          {activeTab === 'matches' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
                <h1 className="text-2xl font-extrabold text-charcoal-900">
                  My Compatible Roommate Matches ({matchedProfiles.length})
                </h1>
                <p className="text-xs text-charcoal-600 mt-0.5">
                  Roommates you liked or matched with. Click any profile to chat or inspect your AI compatibility report.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchedProfiles.map((cand) => {
                  const rep = calculateCompatibility(currentUser, cand);
                  return (
                    <div
                      key={cand.id}
                      className="rounded-3xl border border-cream-200 bg-white overflow-hidden shadow-soft flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-56">
                          <img src={cand.photos[0]} alt={cand.fullName} className="h-full w-full object-cover" />
                          <div className="absolute top-3 right-3 rounded-full bg-lavender-600 px-3 py-1 text-xs font-extrabold text-white">
                            {rep.overallScore}% Match
                          </div>
                        </div>
                        <div className="p-5 space-y-2">
                          <h3 className="text-lg font-extrabold text-charcoal-900">
                            {cand.fullName}, {cand.age}
                          </h3>
                          <p className="text-xs text-charcoal-600">
                            {cand.occupation} • {cand.preferredLocality}, {cand.currentCity}
                          </p>
                          <p className="text-xs text-charcoal-700">{rep.summaryText}</p>
                        </div>
                      </div>
                      <div className="p-5 pt-0 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSplitModalInitialPartner(cand);
                            setSplitModalOpen(true);
                          }}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                        >
                          <Landmark className="h-3.5 w-3.5" />
                          Create Joint Split Account
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAiTargetCandidateId(cand.id);
                            setActiveTab('roomie-ai');
                          }}
                          className="flex-1 rounded-xl border border-cream-300 py-2.5 text-xs font-bold text-charcoal-800"
                        >
                          AI Breakdown
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChatPartnerId(cand.id);
                            setActiveTab('messages');
                          }}
                          className="flex-1 rounded-xl bg-lavender-600 py-2.5 text-xs font-bold text-white"
                        >
                          Open Chat
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: MESSAGES */}
          {activeTab === 'messages' && (
            <MessagesView
              currentUser={currentUser}
              allProfiles={candidates}
              conversations={conversations}
              activePartnerId={activeChatPartnerId}
              onSelectPartner={(id) => setActiveChatPartnerId(id)}
              onSendMessage={handleSendMessage}
              onUnmatchPartner={(partnerId) => {
                setConversations((prev) => prev.filter((c) => c.partnerId !== partnerId));
                setLikedIds((prev) => prev.filter((id) => id !== partnerId));
              }}
              onOpenReportModal={(id, name, type) => setReportModalTarget({ id, name, type })}
              onOpenSplitAccountForPartner={(partner) => {
                setSplitModalInitialPartner(partner);
                setSplitModalOpen(true);
              }}
            />
          )}

          {/* TAB 6: 55-QUESTION COMPATIBILITY QUIZ */}
          {activeTab === 'quiz' && (
            <PersonalityQuizView
              answers={currentUser.quizAnswers}
              privacy={currentUser.privacy}
              onUpdateAnswer={(qId, val) =>
                setCurrentUser((prev) => ({
                  ...prev,
                  quizAnswers: {
                    ...prev.quizAnswers,
                    [qId]: val,
                  },
                }))
              }
              onUpdatePrivacy={(updated: Partial<PrivacySettings>) =>
                setCurrentUser((prev) => ({
                  ...prev,
                  privacy: { ...prev.privacy, ...updated },
                }))
              }
              onFinishQuiz={() => setActiveTab('discover')}
            />
          )}

          {/* TAB 7: ROOMIE AI ASSISTANT */}
          {activeTab === 'roomie-ai' && (
            <RoomieAIView
              currentUser={currentUser}
              candidates={candidates}
              initialSelectedCandidateId={aiTargetCandidateId}
              onUpdateBio={(newBio) => setCurrentUser((prev) => ({ ...prev, bio: newBio }))}
              onSendIcebreakerToChat={(partnerId, question) => {
                handleSendMessage(partnerId, {
                  senderId: currentUser.id,
                  type: 'text',
                  content: question,
                });
                setActiveChatPartnerId(partnerId);
                setActiveTab('messages');
              }}
            />
          )}

          {/* TAB 8: SHARED LIVING DASHBOARD */}
          {activeTab === 'shared-living' && (
            <SharedLivingView
              currentUser={currentUser}
              splitAccounts={splitAccounts}
              activeSplitAccountId={activeSplitAccountId}
              onSelectSplitAccount={(id) => setActiveSplitAccountId(id)}
              onOpenCreateSplitModal={() => {
                setSplitModalInitialPartner(matchedProfiles[0] || recommendedProfiles[0] || null);
                setSplitModalOpen(true);
              }}
              onTopUpSplitPool={(accountId, amount) => {
                setSplitAccounts((prev) =>
                  prev.map((acc) =>
                    acc.id === accountId
                      ? {
                          ...acc,
                          sharedPoolBalance: acc.sharedPoolBalance + amount,
                          settlements: [
                            {
                              id: `set-topup-${Date.now()}`,
                              date: 'Just now',
                              description: 'Joint Kitchen/Maid Pool Top-Up (50/50 Split)',
                              amount,
                              fromName: `${currentUser.fullName.split(' ')[0]} & ${acc.partnerName.split(' ')[0]}`,
                              toName: 'Joint Split Pool',
                              method: 'UPI Instant',
                            },
                            ...acc.settlements,
                          ],
                        }
                      : acc
                  )
                );
              }}
              onSettleAllPendingForAccount={(accountId) => {
                const unsettled = sharedExpenses.filter((e) => !e.isSettled);
                const totalSettled = unsettled.reduce((sum, e) => sum + e.roommateShare, 0);
                setSharedExpenses((prev) => prev.map((e) => ({ ...e, isSettled: true })));
                if (totalSettled > 0) {
                  setSplitAccounts((prev) =>
                    prev.map((acc) =>
                      acc.id === accountId
                        ? {
                            ...acc,
                            settlements: [
                              {
                                id: `set-all-${Date.now()}`,
                                date: 'Just now',
                                description: `Settled ${unsettled.length} Pending Shared Bills via UPI`,
                                amount: totalSettled,
                                fromName: acc.partnerName,
                                toName: currentUser.fullName,
                                method: `UPI (${acc.partnerUpiId})`,
                              },
                              ...acc.settlements,
                            ],
                          }
                        : acc
                    )
                  );
                }
              }}
              expenses={sharedExpenses}
              cleaningTasks={cleaningTasks}
              reminders={reminders}
              onAddExpense={(exp) =>
                setSharedExpenses((prev) => [{ ...exp, id: `exp-${Date.now()}` }, ...prev])
              }
              onToggleSettleExpense={(id) =>
                setSharedExpenses((prev) =>
                  prev.map((e) => (e.id === id ? { ...e, isSettled: !e.isSettled } : e))
                )
              }
              onAddCleaningTask={(task) =>
                setCleaningTasks((prev) => [...prev, { ...task, id: `task-${Date.now()}` }])
              }
              onToggleCleaningTask={(id) =>
                setCleaningTasks((prev) =>
                  prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
                )
              }
              onAddReminder={(rem) =>
                setReminders((prev) => [...prev, { ...rem, id: `rem-${Date.now()}` }])
              }
              onToggleReminder={(id) =>
                setReminders((prev) =>
                  prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
                )
              }
            />
          )}

          {/* TAB 9: SAVED PROFILES */}
          {activeTab === 'saved-profiles' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
                <h1 className="text-2xl font-extrabold text-charcoal-900">
                  Saved Roommate Profiles ({savedProfileIds.length})
                </h1>
                <p className="text-xs text-charcoal-600">
                  Bookmarked roommates to review or compare before moving in.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {candidates
                  .filter((c) => savedProfileIds.includes(c.id))
                  .map((cand) => {
                    const rep = calculateCompatibility(currentUser, cand);
                    return (
                      <div
                        key={cand.id}
                        className="rounded-3xl border border-cream-200 bg-white p-5 shadow-soft space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={cand.photos[0]}
                            alt={cand.fullName}
                            className="h-14 w-14 rounded-2xl object-cover"
                          />
                          <div>
                            <span className="text-xs font-extrabold text-lavender-600">
                              {rep.overallScore}% Compatible
                            </span>
                            <h3 className="text-base font-extrabold text-charcoal-900">
                              {cand.fullName}, {cand.age}
                            </h3>
                            <p className="text-xs text-charcoal-600">
                              {cand.preferredLocality}, {cand.currentCity}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-charcoal-700">{cand.bio}</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveChatPartnerId(cand.id);
                              setActiveTab('messages');
                            }}
                            className="flex-1 rounded-xl bg-charcoal-900 py-2 text-xs font-bold text-white"
                          >
                            Message
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedProfileIds((prev) => prev.filter((id) => id !== cand.id))
                            }
                            className="rounded-xl border border-cream-300 px-3 py-2 text-xs font-bold text-charcoal-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TAB 10: SAVED ROOMS */}
          {activeTab === 'saved-rooms' && (
            <div className="space-y-6">
              <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-soft">
                <h1 className="text-2xl font-extrabold text-charcoal-900">
                  Saved Rooms & Properties ({savedPropertyIds.length})
                </h1>
                <p className="text-xs text-charcoal-600">
                  Shortlisted rooms across your target neighborhoods.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {properties
                  .filter((p) => savedPropertyIds.includes(p.id))
                  .map((prop) => (
                    <div
                      key={prop.id}
                      className="rounded-3xl border border-cream-200 bg-white overflow-hidden shadow-soft flex flex-col justify-between"
                    >
                      <img src={prop.photos[0]} alt={prop.title} className="h-48 w-full object-cover" />
                      <div className="p-5 space-y-2">
                        <div className="flex justify-between text-xs font-bold text-lavender-700">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {prop.locality}, {prop.city}
                          </span>
                          <span>₹{prop.monthlyRent.toLocaleString('en-IN')}/mo</span>
                        </div>
                        <h3 className="text-base font-extrabold text-charcoal-900">{prop.title}</h3>
                        <p className="text-xs text-charcoal-600 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> Available from {prop.availableFrom}
                        </p>
                        <div className="pt-2 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveChatPartnerId(prop.hostUserId);
                              setActiveTab('messages');
                            }}
                            className="flex-1 rounded-xl bg-lavender-600 py-2 text-xs font-bold text-white"
                          >
                            Contact Host
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedPropertyIds((prev) => prev.filter((id) => id !== prop.id))
                            }
                            className="rounded-xl border border-cream-300 px-3 py-2 text-xs font-bold text-charcoal-600"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 11: MY PROFILE & PRIVACY */}
          {activeTab === 'profile' && (
            <MyProfileView
              currentUser={currentUser}
              onUpdateUser={(updated) => setCurrentUser((prev) => ({ ...prev, ...updated }))}
              onOpenQuiz={() => setActiveTab('quiz')}
              onDeleteAccount={() => {
                clearSavedSessionMeta();
                localStorage.removeItem(STORAGE_KEY);
                setCurrentUser(DEFAULT_CURRENT_USER);
                setActiveTab('overview');
                setIsAuthenticated(false);
              }}
            />
          )}

          {/* TAB 12: ADMIN MODERATION PANEL */}
          {activeTab === 'admin' && (
            <AdminPanelView
              users={[currentUser, ...recommendedProfiles.filter((u) => !u.isDemoSample)]}
              properties={properties}
              reports={reports}
              onToggleSuspendUser={(userId) =>
                setCandidates((prev) =>
                  prev.map((u) =>
                    u.id === userId
                      ? { ...u, accountStatus: u.accountStatus === 'suspended' ? 'active' : 'suspended' }
                      : u
                  )
                )
              }
              onRemoveProperty={(propId) =>
                setProperties((prev) =>
                  prev.map((p) => (p.id === propId ? { ...p, status: 'removed' } : p))
                )
              }
              onResolveReport={(repId, status) =>
                setReports((prev) => prev.map((r) => (r.id === repId ? { ...r, status } : r)))
              }
            />
          )}
        </main>
      </div>

      {/* Mobile Responsive Bottom Navigation Bar (Section 19) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-cream-200 bg-white/95 backdrop-blur-md px-2 py-2 flex items-center justify-around">
        {[
          { id: 'overview', label: 'Home', icon: Home },
          { id: 'discover', label: 'Discover', icon: Compass },
          { id: 'quiz', label: 'Quiz', icon: Sliders },
          { id: 'rooms', label: 'Rooms', icon: Building2 },
          { id: 'messages', label: 'Chat', icon: MessageSquare },
          { id: 'roomie-ai', label: 'Roomie AI', icon: Sparkles },
        ].map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id as DashboardTab)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                active ? 'text-lavender-600' : 'text-charcoal-500'
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mutual Match Celebration Dialog */}
      {newMatchModalUser && (
        <LightDismissDialog
          open={Boolean(newMatchModalUser)}
          onClose={() => setNewMatchModalUser(null)}
          title={`It’s a Roommate Match with ${newMatchModalUser.fullName.split(' ')[0]}! 🎉`}
          subtitle="You matched — start a conversation or suggest a coffee meetup."
          maxWidthClass="max-w-md"
        >
          {(() => {
            const rep = calculateCompatibility(currentUser, newMatchModalUser);
            return (
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <img
                    src={currentUser.photos[0]}
                    alt={currentUser.fullName}
                    className="h-20 w-20 rounded-3xl object-cover border-2 border-lavender-500"
                  />
                  <div className="rounded-2xl bg-lavender-100 px-3 py-1.5 text-sm font-extrabold text-lavender-800">
                    {rep.overallScore}%
                  </div>
                  <img
                    src={newMatchModalUser.photos[0]}
                    alt={newMatchModalUser.fullName}
                    className="h-20 w-20 rounded-3xl object-cover border-2 border-coral-500"
                  />
                </div>
                <p className="text-xs text-charcoal-700 leading-relaxed">{rep.summaryText}</p>
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const matchedUser = newMatchModalUser;
                      setNewMatchModalUser(null);
                      setSplitModalInitialPartner(matchedUser);
                      setSplitModalOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-700 transition"
                  >
                    <Landmark className="h-4 w-4" />
                    Create Joint Split Account with {newMatchModalUser.fullName.split(' ')[0]}
                  </button>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setNewMatchModalUser(null)}
                      className="flex-1 rounded-2xl border border-cream-300 py-2.5 text-xs font-bold text-charcoal-700"
                    >
                      Keep Swiping
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const id = newMatchModalUser.id;
                        setNewMatchModalUser(null);
                        setActiveChatPartnerId(id);
                        setActiveTab('messages');
                      }}
                      className="flex-1 rounded-2xl bg-lavender-600 py-2.5 text-xs font-bold text-white"
                    >
                      Message {newMatchModalUser.fullName.split(' ')[0]} →
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </LightDismissDialog>
      )}

      {/* Post-Match Create Joint Split Account Modal */}
      <SplitAccountModal
        open={splitModalOpen}
        onClose={() => setSplitModalOpen(false)}
        currentUser={currentUser}
        matchedProfiles={matchedProfiles.length > 0 ? matchedProfiles : candidates}
        initialPartner={splitModalInitialPartner}
        onCreateSplitAccount={(newAcc) => {
          setSplitAccounts((prev) => [newAcc, ...prev]);
          setActiveSplitAccountId(newAcc.id);
          setActiveTab('shared-living');
          pushNotification({
            type: 'bill_reminder',
            title: `Joint Split Account Created with ${newAcc.partnerName.split(' ')[0]}!`,
            body: `Handle ${newAcc.accountHandle} is active with a ${newAcc.defaultYourSplitPct}/${
              100 - newAcc.defaultYourSplitPct
            }% split ratio.`,
            actionTab: 'shared-living',
          });
        }}
      />

      {/* Trust & Safety Report Dialog */}
      {reportModalTarget && (
        <LightDismissDialog
          open={Boolean(reportModalTarget)}
          onClose={() => setReportModalTarget(null)}
          title={`Report ${reportModalTarget.name}`}
          subtitle="Roomie Trust & Safety — Reports go directly to our moderation queue."
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleSubmitSafetyReport} className="space-y-4 text-xs">
            <div>
              <label className="font-bold block mb-1">Reason for Report</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full rounded-xl border border-cream-300 px-3 py-2.5"
              >
                <option value="Suspicious / Broker Account">Broker demanding visiting fee or brokerage</option>
                <option value="Fake Photos or Misleading Listing">Fake photos or misleading property details</option>
                <option value="Inappropriate Behavior">Inappropriate or disrespectful messages</option>
                <option value="Spam or Scam">Spam or advance-deposit scam</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Additional Context</label>
              <textarea
                rows={3}
                required
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Share what happened so our moderation team can take action..."
                className="w-full rounded-xl border border-cream-300 p-3"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-2xl bg-coral-600 py-3 font-bold text-white hover:bg-coral-700"
            >
              Submit Confidential Safety Report
            </button>
          </form>
        </LightDismissDialog>
      )}

      {/* Logout Confirmation Dialog */}
      <LightDismissDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        title="Log out of Roomie?"
        subtitle="Your matches, messages, and split accounts are safely saved."
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-charcoal-700 leading-relaxed">
            Are you sure you want to log out and return to the landing page?
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(false)}
              className="flex-1 rounded-2xl border border-cream-300 bg-white py-2.5 font-bold text-charcoal-800 hover:bg-cream-100 transition"
            >
              Cancel (Stay Logged In)
            </button>
            <button
              type="button"
              onClick={() => {
                clearSavedSessionMeta();
                setLogoutConfirmOpen(false);
                setIsAuthenticated(false);
                setActiveTab('overview');
              }}
              className="flex-1 rounded-2xl bg-coral-600 py-2.5 font-bold text-white hover:bg-coral-700 transition"
            >
              Yes, Log Out
            </button>
          </div>
        </div>
      </LightDismissDialog>
    </div>
  );
}
