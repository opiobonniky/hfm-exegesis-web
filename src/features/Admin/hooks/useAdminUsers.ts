// Paginated account management and the read-only deleted-account archive.
import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "../services/adminApi";
import type { AdminUser, AdminUserColumn, AdminUserFilter, AdminUserRoleFilter, AdminUserTab } from "../types";
import {
  ADMIN_USER_COLUMNS,
  DELETED_USERS_PAGE_SIZE,
  USERS_PAGE_SIZE,
  USER_SEARCH_DEBOUNCE_MS,
  USER_ROLE_MAP,
} from "../constants";
import { tt } from "@/components/languages/hardcodedTranslate";

export function useAdminUsers(accountView: "current" | "deleted" = "current") {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(USERS_PAGE_SIZE);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [counts, setCounts] = useState<Record<AdminUserTab, number>>();
  const [tab, setTab] = useState<AdminUserTab>("all");
  const [role, setRole] = useState<AdminUserRoleFilter>("all");
  const [status, setStatus] = useState<AdminUserFilter>("all");
  const [verified, setVerified] = useState<AdminUserFilter>("all");
  const [columns, setColumns] = useState(() => new Set(ADMIN_USER_COLUMNS.map(column => column.id)));
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const requestId = useRef(0);
  const countsDirty = useRef(true);
  const pageSize = accountView === "deleted" ? DELETED_USERS_PAGE_SIZE : rowsPerPage;

  const loadUsers = useCallback(
    async (pageNum: number, q: string, append = false) => {
      const request = ++requestId.current;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setLoadError(false);
      try {
        const res = await adminApi.request("admin", "get-users-by-admin", {
          page: pageNum + 1,
          pageSize,
          search: q || undefined,
          accountView,
          listPreview: true,
          ...(accountView === "current" && {
            includeCounts: countsDirty.current,
            role: tab === "admins" ? 1 : role === "all" ? undefined : Number(role),
            active: tab === "active" ? true : status === "all" ? undefined : status === "yes",
            verified: verified === "all" ? undefined : verified === "yes",
          }),
        });
        if (request !== requestId.current) return;
        if (res?.returnCode !== 200) throw new Error(res?.returnMessage);
        const data = res?.returnData;
        const items: AdminUser[] = data?.users || data?.content || data || [];
        setUsers((prev) => (append ? [...prev, ...items] : items));
        const total = data?.totalCount ?? 0;
        const totalPages =
          data?.totalPages ?? Math.ceil(total / pageSize);
        if (!append && pageNum > 0 && pageNum >= totalPages) {
          setPage(Math.max(0, totalPages - 1));
          return;
        }
        setTotalCount(total);
        setHasMore(pageNum + 1 < totalPages);
        if (data?.counts) {
          setCounts(data.counts);
          countsDirty.current = false;
        }
      } catch {
        if (request !== requestId.current) return;
        setLoadError(true);
        toast({ title: tt("Failed to load users"), variant: "destructive" });
      } finally {
        if (request === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [toast, accountView, pageSize, tab, role, status, verified],
  );

  useEffect(() => {
    if (accountView === "current") void loadUsers(page, searchDebounced);
  }, [accountView, page, searchDebounced, loadUsers, reloadVersion]);

  useEffect(() => {
    if (accountView === "deleted") void loadUsers(0, searchDebounced);
  }, [accountView, searchDebounced, loadUsers]);

  useEffect(() => () => { requestId.current += 1; }, []);

  // Debounce search
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      if (search.trim() === searchDebounced) return;
      setPage(0);
      setSelectedIds(new Set());
      setSearchDebounced(search.trim());
    }, USER_SEARCH_DEBOUNCE_MS);
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [search, searchDebounced]);

  // Infinite scroll observer
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (accountView !== "deleted" || !sentinel || !hasMore || loading || loadingMore || loadError) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loadingMore) {
          const nextPage = page + 1;
          setPage(nextPage);
          loadUsers(nextPage, searchDebounced, true);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [accountView, hasMore, loading, loadingMore, loadError, page, searchDebounced, loadUsers]);

  const handleToggleStatus = useCallback(
    async (user: AdminUser) => {
      setActionLoading(user.id);
      try {
        const newStatus = !user.status;
        const res = await adminApi.request("admin", "toggle-user-status", {
          username: user.username,
          status: newStatus,
        });
        if (res.returnCode === 200) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === user.id ? { ...u, status: newStatus } : u,
            ),
          );
          toast({ title: newStatus ? "User activated" : "User deactivated" });
          countsDirty.current = true;
          requestId.current++;
          setReloadVersion(version => version + 1);
        } else throw new Error(res.returnMessage);
      } catch {
        toast({ title: tt("Failed to update status"), variant: "destructive" });
      } finally {
        setActionLoading(null);
      }
    },
    [toast],
  );

  const handleToggleVerification = useCallback(
    async (user: AdminUser) => {
      setActionLoading(user.id);
      try {
        const newVerified = !user.emailVerified;
        const res = await adminApi.request(
          "admin",
          "toggle-user-verification",
          {
            username: user.username,
            isVerified: newVerified,
          },
        );
        if (res.returnCode === 200) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === user.id ? { ...u, emailVerified: newVerified } : u,
            ),
          );
          toast({
            title: newVerified ? "User verified" : "Verification removed",
          });
          if (verified !== "all" || loading) {
            requestId.current++;
            setReloadVersion(version => version + 1);
          }
        } else throw new Error(res.returnMessage);
      } catch {
        toast({
          title: tt("Failed to update verification"),
          variant: "destructive",
        });
      } finally {
        setActionLoading(null);
      }
    },
    [toast, verified, loading],
  );

  const handleUpdateRole = useCallback(
    async (user: AdminUser, newRole: number) => {
      if (newRole === user.userRole) return;
      setActionLoading(user.id);
      // Optimistic update — revert on failure
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, userRole: newRole } : u)),
      );
      try {
        const res = await adminApi.request("admin", "update-user", {
          username: user.username,
          roleId: newRole,
        });
        if (res.returnCode === 200) {
          toast({
            title: `Role updated`,
            description: `${user.firstName || user.username} is now ${USER_ROLE_MAP[newRole]?.label ?? "a user"}.`,
          });
          countsDirty.current = true;
          requestId.current++;
          setReloadVersion(version => version + 1);
        } else {
          throw new Error(res.message || "Update failed");
        }
      } catch {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === user.id ? { ...u, userRole: user.userRole } : u,
          ),
        );
        toast({ title: tt("Failed to update role"), variant: "destructive" });
      } finally {
        setActionLoading(null);
      }
    },
    [toast],
  );

  // Permanently delete a user and ALL their data (activity, journal,
  // highlights, notes, favorites, reading history, quiz answers, plan
  // progress, verifications, messages, daily verses). Backend enforces
  // self-deletion and existence checks.
  const handleDeleteUser = useCallback(
    async (user: AdminUser) => {
      setActionLoading(user.id);
      try {
        const res = await adminApi.request("admin", "delete-user", {
          username: user.username,
        });
        if (res.returnCode === 200) {
          setUsers((prev) => prev.filter((u) => u.id !== user.id));
          setTotalCount((prev) => Math.max(0, prev - 1));
          setUserToDelete(null);
          setSelectedIds(previous => new Set([...previous].filter(id => id !== user.id)));
          countsDirty.current = true;
          requestId.current++;
          setReloadVersion(version => version + 1);
          toast({
            title: tt("User deleted"),
            description: `${user.firstName || user.username} and all associated data were permanently removed.`,
          });
        } else {
          toast({
            title: res.returnMessage || "Failed to delete user",
            variant: "destructive",
          });
        }
      } catch {
        toast({ title: tt("Failed to delete user"), variant: "destructive" });
      } finally {
        setActionLoading(null);
      }
    },
    [toast],
  );

  const refresh = useCallback(() => {
    if (accountView === "current") {
      countsDirty.current = true;
      requestId.current++;
      setReloadVersion(version => version + 1);
    }
    else {
      setPage(0);
      void loadUsers(0, searchDebounced);
    }
  }, [accountView, loadUsers, searchDebounced]);

  const goToPage = (next: number) => {
    setSelectedIds(new Set());
    setPage(next);
  };
  const changeTab = (value: AdminUserTab) => {
    goToPage(0);
    setRole("all");
    setStatus("all");
    setTab(value);
  };
  const toggleColumn = (column: AdminUserColumn) => setColumns(previous => {
    const next = new Set(previous);
    if (next.has(column)) next.delete(column);
    else next.add(column);
    return next;
  });
  const toggleSelection = (ids: string[], checked: boolean) => setSelectedIds(previous => {
    const next = new Set(previous);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    return next;
  });

  const goBack = useCallback(() => navigate(-1), [navigate]);
  const openCreateUser = useCallback(
    () => navigate("/admin/users/create"),
    [navigate],
  );
  const viewUser = useCallback(
    (user: AdminUser) => navigate("/admin/users/detail", { state: { userId: user.id } }),
    [navigate],
  );

  return {
    data: {
      users,
      loading,
      loadingMore,
      search,
      hasMore,
      totalCount,
      counts, tab, role, status, verified, columns, selectedIds, userToDelete, loadError,
      page, pageSize, totalPages: Math.ceil(totalCount / pageSize),
      actionLoading,
      sentinelRef,
      goBack,
      openCreateUser,
    },
    actions: {
      setSearch,
      handleToggleStatus,
      handleToggleVerification,
      handleUpdateRole,
      handleDeleteUser,
      refresh,
      goBack,
      openCreateUser,
      viewUser,
      goToPage, changeTab, toggleColumn, toggleSelection, setUserToDelete,
      changePageSize: (size: number) => { goToPage(0); setRowsPerPage(size); },
      changeRole: (value: AdminUserRoleFilter) => { goToPage(0); setRole(value); },
      changeStatus: (value: AdminUserFilter) => { goToPage(0); setStatus(value); },
      changeVerified: (value: AdminUserFilter) => { goToPage(0); setVerified(value); },
    },
  };
}
