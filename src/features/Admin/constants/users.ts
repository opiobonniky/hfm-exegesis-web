import { tt } from '@/components/languages/hardcodedTranslate';
import type { AdminUserColumn, AdminUserTab } from '../types';
// ─── Admin Users Constants ────────────────────────────────────────────────────

export const USERS_PAGE_SIZES = [10, 15, 20] as const;
export const USERS_PAGE_SIZE = USERS_PAGE_SIZES[0];
export const DELETED_USERS_PAGE_SIZE = 20;
export const USER_SEARCH_DEBOUNCE_MS = 300;
export const ADMIN_BOOK_PROLOGUES_PAGE_SIZE = 24;

export const ADMIN_USER_TABS: { id: AdminUserTab; label: string }[] = [
  { id: "all", label: "All users" }, { id: "active", label: "Active" }, { id: "admins", label: "Administrators" },
];

export const ADMIN_USER_COLUMNS: { id: AdminUserColumn; label: string }[] = [
  { id: "role", label: "Role" }, { id: "status", label: "Status" },
  { id: "verification", label: "Email verification" }, { id: "subscription", label: "Subscription" },
  { id: "activity", label: "Last activity" },
];

export const USER_ROLE_MAP: Record<number, { label: string; color: string }> = {
  1: { label: tt("Admin"), color: "bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400" },
  2: { label: tt("User"), color: "bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" },
};
