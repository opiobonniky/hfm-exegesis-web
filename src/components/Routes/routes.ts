import { ComponentType, lazy } from "react";
import { tt } from '@/components/languages/hardcodedTranslate';

// Lazy load components for code splitting
const Landing = lazy(() => import("@/features/Auth/pages/Landing"));
const Login = lazy(() => import("@/features/Auth/pages/Login"));
const GoogleRegister = lazy(() => import("@/features/Auth/pages/GoogleRegister"));
const RegisterEntry = lazy(() => import("@/features/Onboarding/pages/RegisterEntry"));
const VerifyAccount = lazy(() => import("@/features/Auth/pages/VerifyAccount"));
const Onboarding = lazy(() => import("@/features/Onboarding/pages/OnboardingPage"));
const ForgotPassword = lazy(() => import("@/features/Auth/pages/ForgotPassword"));
const ForceChangePassword = lazy(() => import("@/features/Auth/pages/ForceChangePassword"));
const Dashboard = lazy(() => import("@/features/Admin/pages/AdminDashboard"));
const HomeDashboard = lazy(() => import("@/features/Home/pages/HomeDashboard"));
const VerseExplanations = lazy(() => import("@/features/Bible/pages/VerseExplanations"));
const AddDailyVerse = lazy(() => import("@/features/DailyContent/pages/AddDailyVerse"));
const DailyDevotions = lazy(() => import("@/features/DailyContent/pages/DailyDevotions"));
const AddDailyDevotion = lazy(() => import("@/features/DailyContent/pages/AddDailyDevotion"));
const AddDailyExegesis = lazy(() => import("@/features/DailyContent/pages/AddDailyExegesis"));
const AddExplanation = lazy(() => import("@/features/DailyContent/pages/AddExplanation"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const PlanDetail = lazy(() => import("@/features/ReadingPlan/pages/PlanDetail"));
const AddReadingPlan = lazy(() => import("@/features/ReadingPlan/pages/AddReadingPlan"));
const ReadingPlans = lazy(() => import("@/features/ReadingPlan/pages/ReadingPlans"));
const EditReadingPlan = lazy(() => import("@/features/ReadingPlan/pages/EditReadingPlan"));

const BibleReader = lazy(() => import("@/features/Bible/pages/BibleReader"));
const BibleBookSelection = lazy(() => import("@/features/Bible/pages/BibleBookSelection"));
const BibleChapterSelection = lazy(() => import("@/features/Bible/pages/BibleChapterSelection"));
const TestSessionSetup = lazy(() => import("@/features/Bible/pages/TestSessionSetup"));
const BookOverview = lazy(() => import("@/features/Bible/pages/BookOverview"));
const UserDashboard = lazy(() => import("@/features/Home/pages/UserDashboard"));
const UserDailyVerse = lazy(() => import("@/features/DailyContent/pages/UserDailyVerse"));
const UserPlans = lazy(() => import("@/features/ReadingPlan/pages/UserPlans"));
const BibleReadingPlan = lazy(() => import("@/features/ReadingPlan/pages/BibleReadingPlan"));
const DailyReading = lazy(() => import("@/features/ReadingPlan/pages/DailyReading"));
const Highlights = lazy(() => import("@/features/Bible/pages/Highlights"));
const Notes = lazy(() => import("@/features/Bible/pages/Notes"));
const Favorites = lazy(() => import("@/features/Bible/pages/Favorites"));
const HistoryPage = lazy(() => import("@/features/Bible/pages/History"));
const Settings = lazy(() => import("@/features/Settings/pages/Settings"));
const Journal = lazy(() => import("@/features/Journal/pages/Journal"));
const JournalEntry = lazy(() => import("@/features/Journal/pages/JournalEntry"));
const JournalDetail = lazy(() => import("@/features/Journal/pages/JournalDetail"));
const UserDevotions = lazy(() => import("@/features/DailyContent/pages/UserDevotions"));
const Search = lazy(() => import("@/features/Bible/pages/Search"));
const TriviaHome = lazy(() => import("@/features/Trivia/pages/TriviaHome"));
const TriviaQuestions = lazy(() => import("@/features/Trivia/pages/TriviaQuestions"));
const TriviaPerformance = lazy(() => import("@/features/Trivia/pages/TriviaPerformance"));
const StudyBible = lazy(() => import("@/features/Lab/pages/LabDictionary"));
const BibleStudyFlow = lazy(() => import("@/features/Lab/pages/LabFlow"));
const LabHome = lazy(() => import("@/features/Lab/pages/LabHome"));
const LabReview = lazy(() => import("@/features/Lab/pages/LabReview"));
const AdminDashboard = lazy(() => import("@/features/Admin/pages/AdminDashboard"));
const AdminStudyTools = lazy(() => import("@/features/Admin/pages/AdminStudyTools"));
const AddStudyWord = lazy(() => import("@/features/Admin/pages/AddStudyWord"));
const AdminTrivia = lazy(() => import("@/features/Admin/pages/AdminTrivia"));
const LegacyDailyContentRedirect = lazy(() => import("./LegacyDailyContentRedirect"));
const DailyVerses = lazy(() => import("@/features/DailyContent/pages/DailyVerses"));
const AdminSubscriptions = lazy(() => import("@/features/Admin/pages/AdminSubscriptions"));

const AdminBookPrologues = lazy(() => import("@/features/Admin/pages/AdminBookPrologues"));
const AddBookPrologue = lazy(() => import("@/features/Admin/pages/AddBookPrologue"));
const BookPrologueEditorRedirect = lazy(() => import("@/features/Admin/pages/BookPrologueEditorRedirect"));
const AdminVerseExplanations = lazy(() => import("@/features/Admin/pages/AdminVerseExplanations"));
const AdminTriviaPerformance = lazy(() => import("@/features/Admin/pages/AdminTriviaPerformance"));
const DailyVerseDetail = lazy(() => import("@/features/DailyContent/pages/DailyVerseDetail"));
const DailyDevotionDetail = lazy(() => import("@/features/DailyContent/pages/DailyDevotionDetail"));
const DailyExegesisDetail = lazy(() => import("@/features/DailyContent/pages/DailyExegesisDetail"));
const AdminDailyExegesis = lazy(() => import("@/features/Admin/pages/AdminDailyExegesis"));
const AdminTriviaUserDetail = lazy(() => import("@/features/AdminTriviaUserDetail/pages/AdminTriviaUserDetail"));
const AdminAddTriviaQuestion = lazy(() => import("@/features/AdminAddTriviaQuestion/pages/AdminAddTriviaQuestion"));
const TriviaDetail = lazy(() => import("@/features/Admin/pages/TriviaDetail"));
const AdminJournalModeration = lazy(() => import("@/features/Admin/pages/AdminJournalModeration"));
const AdminUsersPage = lazy(() => import("@/features/Admin/pages/AdminUsersPage"));
const AdminUserDetail = lazy(() => import("@/features/Admin/pages/AdminUserDetail"));
const AdminCreateUser = lazy(() => import("@/features/Admin/pages/AdminCreateUser"));
const VerseExplanationDetail = lazy(() => import("@/features/Admin/pages/VerseExplanationDetail"));
const BookPrologueDetail = lazy(() => import("@/features/Admin/pages/BookPrologueDetail"));
const JournalEntryAdminDetail = lazy(() => import("@/features/Admin/pages/JournalEntryAdminDetail"));
const AdminReadingPlanDetail = lazy(() => import("@/features/Admin/pages/AdminReadingPlanDetail"));
const AdminLabStudies = lazy(() => import("@/features/Admin/pages/AdminLabStudies"));
const AdminLabStudyDetail = lazy(() => import("@/features/Admin/pages/AdminLabStudyDetail"));
const AddLabStudy = lazy(() => import("@/features/Admin/pages/AddLabStudy"));
const ExtendedProfile = lazy(() => import("@/features/ExtendedProfile/pages/ExtendedProfile"));
const VoiceSettings = lazy(() => import("@/features/VoiceSettings/pages/VoiceSettings"));
const ReadingSettings = lazy(() => import("@/features/ReadingSettings/pages/ReadingSettings"));
const NotificationSettings = lazy(() => import("@/features/NotificationSettings/pages/NotificationSettings"));
const StrongsDictionary = lazy(() => import("@/features/StrongsDictionary/pages/StrongsDictionary"));
const GuestEntry = lazy(() => import("@/features/GuestEntry/pages/GuestEntry"));
const DailyExegesis = lazy(() => import("@/features/DailyContent/pages/DailyExegesis"));
const SowerPage = lazy(() => import("@/features/Subscription/pages/SowerPage"));
const Support = lazy(() => import("@/features/support/pages/Support"));
const AdminSupport = lazy(() => import("@/features/support/pages/AdminSupport"));
const PlansPage = lazy(() => import("@/features/Subscription/pages/PlansPage"));
const VerseResources = lazy(() => import("@/features/Bible/pages/VerseResources"));
const WhoWeAre = lazy(() => import("@/features/HimFirstMedia/pages/WhoWeAre"));
const LegalTerms = lazy(() => import("@/features/Legal/pages/Terms"));
const PaymentAgreement = lazy(() => import("@/features/Legal/pages/AdditionalPolicies").then(({ PaymentAgreement }) => ({ default: PaymentAgreement })));
const LiabilityDisclaimer = lazy(() => import("@/features/Legal/pages/AdditionalPolicies").then(({ LiabilityDisclaimer }) => ({ default: LiabilityDisclaimer })));
const AcceptableUsePolicy = lazy(() => import("@/features/Legal/pages/AdditionalPolicies").then(({ AcceptableUsePolicy }) => ({ default: AcceptableUsePolicy })));
const LegalPrivacy = lazy(() => import("@/features/Legal/pages/Privacy"));
const DeleteAccount = lazy(() => import("@/features/Legal/pages/DeleteAccount"));
const OurVision = lazy(() => import("@/features/HimFirstMedia/pages/OurVision"));
const OurMission = lazy(() => import("@/features/HimFirstMedia/pages/OurMission"));
const OurGoals = lazy(() => import("@/features/HimFirstMedia/pages/OurGoals"));
const Leadership = lazy(() => import("@/features/HimFirstMedia/pages/Leadership"));
const Founders = lazy(() => import("@/features/HimFirstMedia/pages/Founders"));

// Route configuration interface
export interface RouteConfig {
  path: string;
  component: ComponentType;
  isProtected: boolean;
  adminOnly?: boolean;
  allowGuest?: boolean;
  requiresLayout?: boolean; // Whether to use AppLayout
  requiresPublicLayout?: boolean; // Whether to use PublicLayout
  title?: string;
  exact?: boolean;
}

// Define all routes in a centralized configuration
const routeConfigs = {
  // ==================== PUBLIC ROUTES ====================
  landing: {
    path: "/",
    component: Landing,
    isProtected: false,
    requiresLayout: false,
    title: tt("Welcome"),
  },

  login: {
    path: "/login",
    component: Login,
    isProtected: false,
    requiresLayout: false,
    title: tt("Login"),
  },
  googleRegister: {
    path: "/google-register",
    component: GoogleRegister,
    isProtected: false,
    requiresLayout: false,
    title: tt("Google Register"),
  },
  register: {
    path: "/register",
    component: RegisterEntry,
    isProtected: false,
    requiresLayout: false,
    title: tt("Register"),
  },
  verifyAccount: {
    path: "/verify-account",
    component: VerifyAccount,
    isProtected: false,
    requiresLayout: false,
    title: tt("Verify Account"),
  },
  forgotPassword: {
    path: "/forgot-password",
    component: ForgotPassword,
    isProtected: false,
    requiresLayout: false,
    title: tt("Forgot Password"),
  },

  // ==================== PROTECTED ROUTES (WITHOUT LAYOUT) ====================
  forceChangePassword: {
    path: "/force-change-password",
    component: ForceChangePassword,
    isProtected: true,
    requiresLayout: false,
    title: tt("Change Password"),
  },
  onboarding: {
    path: "/onboarding",
    component: Onboarding,
    isProtected: false,
    requiresLayout: false,
    title: tt("Get started"),
  },

  // ==================== PROTECTED ROUTES (WITH LAYOUT) ====================
  home: {
    path: "/home",
    component: HomeDashboard,
    isProtected: true,
    requiresLayout: true,
    title: tt("Home"),
  },
  dashboard: {
    adminOnly: true,
    path: "/dashboard",
    component: Dashboard,
    isProtected: true,
    requiresLayout: true,
    title: tt("Dashboard"),
  },
  dailyDevotions: {
    adminOnly: true,
    path: "/daily-devotions",
    component: DailyDevotions,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Devotions"),
  },
  addDailyDevotion: {
    adminOnly: true,
    path: "/add-daily-devotion",
    component: AddDailyDevotion,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Daily Devotion"),
  },
  addDailyExegesis: {
    adminOnly: true,
    path: "/add-daily-exegesis",
    component: AddDailyExegesis,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Daily Exegesis"),
  },
  verseExplanations: {
    path: "/verse-explanations",
    component: VerseExplanations,
    isProtected: true,
    requiresLayout: true,
    title: tt("Verse Explanations"),
  },
  addDailyVerse: {
    adminOnly: true,
    path: "/add-daily-verse",
    component: AddDailyVerse,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Daily Verse"),
  },
  addExplanation: {
    adminOnly: true,
    path: "/add-explanation",
    component: AddExplanation,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Explanation"),
  },
  readingPlans: {
    path: "/reading-plans",
    component: ReadingPlans,
    isProtected: true,
    requiresLayout: true,
    title: tt("Reading Plans"),
  },
  addReadingPlan: {
    adminOnly: true,
    path: "/add-reading-plan",
    component: AddReadingPlan,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Reading Plan"),
  },
  editReadingPlan: {
    adminOnly: true,
    path: "/edit-reading-plan/:planId",
    component: EditReadingPlan,
    isProtected: true,
    requiresLayout: true,
    title: tt("Edit Reading Plan"),
  },
  addVerseExplanation: {
    adminOnly: true,
    path: "/admin/add-verse-explanation",
    component: AddExplanation,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Verse Explanation"),
  },
  editVerseExplanation: {
    adminOnly: true,
    path: "/admin/edit-verse-explanation/:bookName/:chapter/:verseNumber",
    component: AddExplanation,
    isProtected: true,
    requiresLayout: true,
    title: tt("Edit Verse Explanation"),
  },


  readingPlanDetail: {
    adminOnly: true,
    path: "/reading-plan-detail/:planId",
    component: PlanDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Reading Plan Detail"),
  },
  bibleReader: {
    allowGuest: true,
    path: "/bible-reader",
    component: BibleReader,
    isProtected: true,
    requiresLayout: true,
    title: tt("Bible Reader"),
  },
  bibleBookSelection: {
    allowGuest: true,
    path: "/bible-books",
    component: BibleBookSelection,
    isProtected: true,
    requiresLayout: true,
    title: tt("Select Book"),
  },
  bibleChapterSelection: {
    allowGuest: true,
    path: "/bible-chapters",
    component: BibleChapterSelection,
    isProtected: true,
    requiresLayout: true,
    title: tt("Select Chapter"),
  },
  testSession: {
    path: "/test-session",
    component: TestSessionSetup,
    isProtected: false,
    requiresLayout: false,
    title: tt("Test Session"),
  },
  bookOverview: {
    allowGuest: true,
    path: "/book-overview",
    component: BookOverview,
    isProtected: true,
    requiresLayout: true,
    title: tt("Book Overview"),
  },
  userDashboard: {
    path: "/user-dashboard",
    component: UserDashboard,
    isProtected: true,
    requiresLayout: true,
    title: tt("My Dashboard"),
  },
  userDailyVerse: {
    path: "/user-daily-verse",
    component: UserDailyVerse,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Verse"),
  },
  userDevotions: {
    path: "/user-devotions",
    component: UserDevotions,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Devotion"),
  },
  userPlans: {
    path: "/my-reading-plans",
    component: BibleReadingPlan,
    isProtected: true,
    requiresLayout: true,
    title: tt("My Reading Plans"),
  },
  dailyReading: {
    path: "/daily-reading/:planId/:day",
    component: DailyReading,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Reading"),
  },
  highlights: {
    path: "/highlights",
    component: Highlights,
    isProtected: true,
    requiresLayout: true,
    title: tt("Highlights"),
  },
  notes: {
    path: "/notes",
    component: Notes,
    isProtected: true,
    requiresLayout: true,
    title: tt("My Notes"),
  },
  favorites: {
    path: "/favorites",
    component: Favorites,
    isProtected: true,
    requiresLayout: true,
    title: tt("Favorites"),
  },
  history: {
    path: "/history",
    component: HistoryPage,
    isProtected: true,
    requiresLayout: true,
    title: tt("Reading History"),
  },
  settings: {
    path: "/settings",
    component: Settings,
    isProtected: true,
    requiresLayout: true,
    title: tt("Settings"),
  },
  deleteAccount: {
    path: "/delete-account",
    component: DeleteAccount,
    isProtected: true,
    requiresLayout: true,
    title: tt("Delete account"),
  },
  journal: {
    path: "/journal",
    component: Journal,
    isProtected: true,
    requiresLayout: true,
    title: tt("Journal"),
  },
  journalEntry: {
    path: "/journal/entry/:entryId",
    component: JournalEntry,
    isProtected: true,
    requiresLayout: true,
    title: tt("Journal Entry"),
  },
  journalDetail: {
    path: "/journal/view/:entryId",
    component: JournalDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Journal Entry"),
  },
  newJournalEntry: {
    path: "/journal/new",
    component: JournalEntry,
    isProtected: true,
    requiresLayout: true,
    title: tt("New Journal Entry"),
  },
  search: {
    allowGuest: true,
    path: "/search",
    component: Search,
    isProtected: true,
    requiresLayout: true,
    title: tt("Search the Word"),
  },
  trivia: {
    path: "/trivia",
    component: TriviaHome,
    isProtected: true,
    requiresLayout: true,
    title: tt("Bible Trivia"),
  },
  triviaQuestions: {
    path: "/trivia/questions",
    component: TriviaQuestions,
    isProtected: true,
    requiresLayout: true,
    title: tt("Trivia Questions"),
  },
  triviaPerformance: {
    path: "/trivia/performance",
    component: TriviaPerformance,
    isProtected: true,
    requiresLayout: true,
    title: tt("Trivia Performance"),
  },
  dictionary: {
    path: "/study-bible",
    component: StudyBible,
    isProtected: true,
    requiresLayout: true,
    title: tt("Dictionary"),
  },
  labFlow: {
    path: "/bible-study",
    component: BibleStudyFlow,
    isProtected: true,
    requiresLayout: true,
    title: tt("Bible Study"),
  },
  studyBible: {
    path: "/lab-home",
    component: LabHome,
    isProtected: true,
    requiresLayout: true,
    title: tt("Study Bible"),
  },
  labReview: {
    path: "/lab-review/:sessionId",
    component: LabReview,
    isProtected: true,
    requiresLayout: true,
    title: tt("Study Review"),
  },
  // Backwards-compat alias for BibleStudy accessed from bible reader
  // Backwards-compat alias for BibleStudy accessed from bible reader
  bibleStudyDirect: {
    path: "/bible-study/:bookName/:chapter/:verseStart",
    component: BibleStudyFlow,
    isProtected: true,
    requiresLayout: true,
    title: tt("Bible Study"),
  },
  bibleStudyDirectRange: {
    path: "/bible-study/:bookName/:chapter/:verseStart/:verseEnd",
    component: BibleStudyFlow,
    isProtected: true,
    requiresLayout: true,
    title: tt("Bible Study"),
  },
  adminDashboard: {
    path: "/admin",
    component: AdminDashboard,
    isProtected: true,
    requiresLayout: true,
    title: tt("Admin Console"),
  },
  adminStudyTools: {
    adminOnly: true,
    path: "/admin/study-tools",
    component: AdminStudyTools,
    isProtected: true,
    requiresLayout: true,
    title: tt("Strong’s Word Studies"),
  },
  addStudyWord: {
    adminOnly: true,
    path: "/admin/study-tools/add",
    component: AddStudyWord,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Study Word"),
  },
  editStudyWord: {
    adminOnly: true,
    path: "/admin/study-tools/words/:strongsId/edit",
    component: AddStudyWord,
    isProtected: true,
    requiresLayout: true,
    title: tt("Edit Study Word"),
  },
  adminTrivia: {
    path: "/admin/trivia",
    component: AdminTrivia,
    isProtected: true,
    requiresLayout: true,
    title: tt("Trivia Management"),
  },
  adminDailyContent: {
    path: "/admin/daily-content",
    component: LegacyDailyContentRedirect,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Content Manager"),
  },
  adminDailyVerses: {
    path: "/admin/daily-verses",
    component: DailyVerses,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Verses"),
  },
  adminSubscriptions: {
    path: "/admin/subscriptions",
    component: AdminSubscriptions,
    isProtected: true,
    requiresLayout: true,
    title: tt("Subscription Manager"),
  },
  adminBookPrologues: {
    path: "/admin/book-prologues",
    component: AdminBookPrologues,
    isProtected: true,
    requiresLayout: true,
    title: tt("Book Prologues Manager"),
  },
  bookPrologueEditor: {
    path: "/admin/book-prologue",
    component: AddBookPrologue,
    isProtected: true,
    requiresLayout: true,
    title: tt("Book Prologue"),
  },
  legacyAddBookPrologue: {
    path: "/admin/add-book-prologue",
    component: BookPrologueEditorRedirect,
    isProtected: true,
    requiresLayout: true,
    title: tt("Book Prologue"),
  },
  legacyEditBookPrologue: {
    path: "/admin/edit-book-prologue/:bookName",
    component: BookPrologueEditorRedirect,
    isProtected: true,
    requiresLayout: true,
    title: tt("Book Prologue"),
  },
  bookPrologueDetail: {
    path: "/admin/book-prologues/:bookName",
    component: BookPrologueDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Book Prologue Detail"),
  },
  adminVerseExplanations: {
    path: "/admin/verse-explanations",
    component: AdminVerseExplanations,
    isProtected: true,
    requiresLayout: true,
    title: tt("Verse Explanations Manager"),
  },
  adminLabStudies: {
    path: "/admin/lab-studies",
    component: AdminLabStudies,
    adminOnly: true,
    isProtected: true,
    requiresLayout: true,
    title: tt("Lab Studies"),
  },
  adminLabStudyDetail: {
    path: "/admin/lab-study-detail",
    component: AdminLabStudyDetail,
    adminOnly: true,
    isProtected: true,
    requiresLayout: true,
    title: tt("Lab Study Details"),
  },
  addLabStudy: {
    path: "/add-lab-study",
    component: AddLabStudy,
    adminOnly: true,
    isProtected: true,
    requiresLayout: true,
    title: tt("Lab Study Editor"),
  },
  verseExplanationDetail: {
    path: "/admin/verse-explanations/detail",
    component: VerseExplanationDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Verse Explanation Detail"),
  },
  adminDailyExegesis: {
    path: "/admin/daily-exegesis",
    component: AdminDailyExegesis,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Exegesis Manager"),
  },
  adminTriviaUserDetail: {
    path: "/admin/trivia/user/:userId",
    component: AdminTriviaUserDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Trivia User Detail"),
  },
  adminAddTriviaQuestion: {
    path: "/admin/trivia/add",
    component: AdminAddTriviaQuestion,
    isProtected: true,
    requiresLayout: true,
    title: tt("Add Trivia Question"),
  },
  adminEditTriviaQuestion: {
    path: "/admin/trivia/edit/:questionId",
    component: AdminAddTriviaQuestion,
    isProtected: true,
    requiresLayout: true,
    title: tt("Edit Trivia Question"),
  },
  triviaDetail: {
    path: "/admin/trivia/:questionId",
    component: TriviaDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Trivia Question Detail"),
  },
  adminTriviaPerformance: {
    path: "/admin/trivia/performance",
    component: AdminTriviaPerformance,
    isProtected: true,
    requiresLayout: true,
    title: tt("Trivia Performance"),
  },
  dailyVerseDetail: {
    path: "/daily-verse-detail",
    component: DailyVerseDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Verse Detail"),
  },
  dailyDevotionDetail: {
    path: "/daily-devotion-detail",
    component: DailyDevotionDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Devotion Detail"),
  },
  dailyExegesisDetail: {
    path: "/daily-exegesis-detail",
    component: DailyExegesisDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Exegesis Detail"),
  },
  adminJournalModeration: {
    path: "/admin/journal-moderation",
    component: AdminJournalModeration,
    isProtected: true,
    requiresLayout: true,
    title: tt("Journal Moderation"),
  },
  journalEntryAdminDetail: {
    path: "/admin/journal-moderation/detail",
    component: JournalEntryAdminDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Journal Entry Detail"),
  },
  adminDeletedUsers: {
    path: '/admin/deleted-users',
    component: lazy(() => import('@/features/Admin/pages/AdminDeletedUsers')),
    isProtected: true,
    adminOnly: true,
    requiresLayout: true,
    title: tt('Deleted accounts'),
  },
  adminUsers: {
    path: "/admin/users",
    component: AdminUsersPage,
    isProtected: true,
    requiresLayout: true,
    title: tt("User Management"),
  },
  adminUserDetail: {
    path: "/admin/users/:userId",
    component: AdminUserDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("User Detail"),
  },
  adminCreateUser: {
    path: "/admin/users/create",
    component: AdminCreateUser,
    isProtected: true,
    requiresLayout: true,
    title: tt("Create User"),
  },
  adminReadingPlanDetail: {
    path: "/admin/reading-plans/:planId",
    component: AdminReadingPlanDetail,
    isProtected: true,
    requiresLayout: true,
    title: tt("Reading Plan Detail"),
  },
  extendedProfile: {
    path: "/extended-profile",
    component: ExtendedProfile,
    isProtected: true,
    requiresLayout: true,
    title: tt("Extended Profile"),
  },
  voiceSettings: {
    path: "/voice-settings",
    component: VoiceSettings,
    isProtected: true,
    requiresLayout: true,
    title: tt("Voice Settings"),
  },
  readingSettings: {
    path: "/reading-settings",
    component: ReadingSettings,
    isProtected: true,
    requiresLayout: true,
    title: tt("Reading Settings"),
  },
  notificationSettings: {
    path: "/notification-settings",
    component: NotificationSettings,
    isProtected: true,
    requiresLayout: true,
    title: tt("Notification Settings"),
  },
  strongsDictionary: {
    path: "/strongs-dictionary",
    component: StrongsDictionary,
    isProtected: true,
    requiresLayout: true,
    title: tt("Strong's Dictionary"),
  },
  guestEntry: {
    path: "/guest",
    component: GuestEntry,
    isProtected: false,
    requiresLayout: false,
    title: tt("Welcome"),
  },
  dailyExegesis: {
    path: "/daily-exegesis",
    component: DailyExegesis,
    isProtected: true,
    requiresLayout: true,
    title: tt("Daily Exegesis"),
  },
  sower: {
    path: "/sower",
    component: SowerPage,
    isProtected: true,
    requiresLayout: true,
    title: tt("Sower"),
  },
  publicPlans: {
    path: "/plans",
    component: PlansPage,
    isProtected: false,
    requiresLayout: false,
    title: tt("Compare Plans"),
  },
  verseResources: {
    path: "/verse-resources",
    component: VerseResources,
    isProtected: true,
    requiresLayout: true,
    title: tt("Verse Resources"),
  },

  // ==================== SUPPORT (complaints / messages to the team) ====================
  support: {
    path: "/support",
    component: Support,
    isProtected: true,
    requiresLayout: true,
    title: tt("Support"),
  },
  adminSupport: {
    path: "/admin/support",
    component: AdminSupport,
    isProtected: true,
    requiresLayout: true,
    title: tt("Support Inbox"),
  },

  bibleBookSelectionLegacyLibrary: {
    allowGuest: true,
    path: "/bible-library",
    component: BibleBookSelection,
    isProtected: true,
    requiresLayout: true,
    title: tt("Select Book"),
  },
  bibleBookSelectionLegacy: {
    allowGuest: true,
    path: "/bible",
    component: BibleBookSelection,
    isProtected: true,
    requiresLayout: true,
    title: tt("Select Book"),
  },

  // ==================== PUBLIC HIM FIRST MEDIA PAGES ====================
  whoWeAre: {
    path: "/who-we-are",
    component: WhoWeAre,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Who We Are"),
  },
  terms: {
    path: "/terms",
    component: LegalTerms,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Terms of Service"),
  },
  privacy: {
    path: "/privacy",
    component: LegalPrivacy,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Privacy Policy"),
  },
  paymentAgreement: {
    path: "/payment-agreement",
    component: PaymentAgreement,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Payment Agreement"),
  },
  liabilityDisclaimer: {
    path: "/liability-disclaimer",
    component: LiabilityDisclaimer,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Liability Disclaimer"),
  },
  acceptableUsePolicy: {
    path: "/acceptable-use-policy",
    component: AcceptableUsePolicy,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Acceptable Use Policy"),
  },
  ourVision: {
    path: "/our-vision",
    component: OurVision,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Our Vision"),
  },
  ourMission: {
    path: "/our-mission",
    component: OurMission,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Our Mission"),
  },
  ourGoals: {
    path: "/our-goals",
    component: OurGoals,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Our Goals"),
  },
  leadership: {
    path: "/leadership",
    component: Leadership,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Leadership"),
  },
  founders: {
    path: "/founders",
    component: Founders,
    isProtected: false,
    requiresPublicLayout: true,
    requiresLayout: false,
    title: tt("Founders"),
  },

  // ==================== 404 NOT FOUND ====================
  notFound: {
    path: "*",
    component: NotFound,
    isProtected: false,
    requiresLayout: false,
    title: tt("Not Found"),
  },
} satisfies Record<string, RouteConfig>;

/**
 * Every route is normalized to the full `RouteConfig` shape. Without this, the
 * inferred type is a union of 95 distinct object literals, so reading an
 * optional field such as `title` or `requiresLayout` off `Object.values(routes)`
 * fails unless every single entry happens to declare it. The literal keys are
 * preserved so `keyof typeof routes` still narrows to the route names.
 */
export const routes = Object.fromEntries(Object.entries(routeConfigs).map(([key, config]) => [key, {
  ...config,
  adminOnly: config.path.startsWith('/admin') || ('adminOnly' in config && config.adminOnly === true),
}])) as unknown as { [K in keyof typeof routeConfigs]: RouteConfig };

// Helper function to get route by key
export const getRoute = (key: keyof typeof routes) => routes[key];

// Helper function to get all protected routes
export const getProtectedRoutes = () =>
  Object.values(routes).filter((route) => route.isProtected);

// Helper function to get all public routes (excluding those that use PublicLayout)
export const getPublicRoutes = () =>
  Object.values(routes).filter((route) => !route.isProtected && !route.requiresPublicLayout);

// Helper function to get public routes that use PublicLayout
export const getPublicLayoutRoutes = () =>
  Object.values(routes).filter((route) => !route.isProtected && route.requiresPublicLayout);

// Helper function to get routes that require layout
export const getLayoutRoutes = () =>
  Object.values(routes).filter((route) => route.requiresLayout);

// Helper to generate path with params
export const generatePath = (
  key: keyof typeof routes,
  params?: Record<string, string | number>,
): string => {
  let path = routes[key].path;

  if (params) {
    Object.entries(params).forEach(([param, value]) => {
      path = path.replace(`:${param}`, String(value));
    });
  }

  return path;
};

// Export route paths for easy navigation
export const routePaths = Object.entries(routes).reduce(
  (acc, [key, config]) => ({
    ...acc,
    [key]: config.path,
  }),
  {} as Record<keyof typeof routes, string>,
);
