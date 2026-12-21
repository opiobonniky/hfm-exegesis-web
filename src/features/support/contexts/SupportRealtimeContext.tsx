import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "@/contexts/AuthContext";
import { APP_NAME } from "@/lib/branding";
import { API_BASE_URL } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { Link } from "react-router-dom";
import type { SupportTicketDetail, SupportUnreadSummary } from '../types';

function supportAttachmentUrl(path: string) {
  if (API_BASE_URL === "/api" && path.startsWith("/") && !path.startsWith("//")) return `${API_BASE_URL}${path}`;
  return new URL(path, new URL(API_BASE_URL, window.location.origin)).href;
}

/** Raw envelope every support socket event carries. Message events include the
 *  new message; unread/ticket events carry only the ticket summary; receipt
 *  events carry `messageIds`. */
export type SupportRealtimePayload = {
  event?: string;
  ticket?: unknown;
  message?: unknown;
  messageIds?: string[];
  ticketIds?: string[];
  unreadCount?: number;
  deliveredAt?: string;
  readAt?: string;
  at?: string;
  userId?: string;
  userOnline?: boolean;
  adminOnline?: boolean;
};

type SupportRealtimeListener = (payload: SupportRealtimePayload) => void;

type SupportRealtimeContextValue = {
  connected: boolean;
  syncThread: (ticketId: number, markRead: boolean) => Promise<{ ticket: SupportTicketDetail; presence: { userOnline: boolean; adminOnline: boolean } }>;
  userUnreadCount: number;
  adminUnreadCount: number;
  supportRevision: number;
  refreshUnread: () => Promise<void>;
  /**
   * Subscribe to raw support socket events so pages can apply the pushed
   * ticket/message directly instead of refetching. Returns an unsubscribe fn.
   */
  subscribe: (listener: SupportRealtimeListener) => () => void;
};

/**
 * Safe no-op context used when a consumer renders outside the provider, or in
 * dev when Vite HMR swaps the provider module (new context object) while a
 * lazily loaded page still holds the previous one. Pages keep working over
 * REST until the next reload instead of crashing the whole route.
 */
const disconnectedSupportRealtime: SupportRealtimeContextValue = {
  connected: false,
  syncThread: () => Promise.reject(new Error("Support is offline")),
  userUnreadCount: 0,
  adminUnreadCount: 0,
  supportRevision: 0,
  refreshUnread: async () => {},
  subscribe: () => () => {},
};

const SupportRealtimeContext = createContext<SupportRealtimeContextValue>(disconnectedSupportRealtime);

export function SupportRealtimeProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, userInfo } = useAuth();
  const [userUnreadCount, setUserUnreadCount] = useState(0);
  const [adminUnreadCount, setAdminUnreadCount] = useState(0);
  const [supportRevision, setSupportRevision] = useState(0);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const syncThread = useCallback((ticketId: number, markRead: boolean): Promise<{ ticket: SupportTicketDetail; presence: { userOnline: boolean; adminOnline: boolean } }> => {
    return new Promise((resolve, reject) => {
      const socket = socketRef.current;
      if (!socket?.connected) { reject(new Error('Support is offline')); return; }
      socket.timeout(5000).emit('support:sync', { ticketId, markRead }, (error: Error | null, result: any) => {
        if (error || result?.status !== 200) { reject(error || new Error(result?.message || 'Sync failed')); return; }
        const ticket = result.data as SupportTicketDetail;
        resolve({ ticket: { ...ticket, messages: ticket.messages.map(message => ({
          ...message,
          attachment: message.attachment ? supportAttachmentUrl(message.attachment) : null,
        })) }, presence: result.presence });
      });
    });
  }, []);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestSequence = useRef(0);
  const activeToken = useRef(userInfo?.token);
  activeToken.current = userInfo?.token;
  const eventListeners = useRef(new Set<SupportRealtimeListener>());

  const subscribe = useCallback((listener: SupportRealtimeListener) => {
    eventListeners.current.add(listener);
    return () => {
      eventListeners.current.delete(listener);
    };
  }, []);

  const broadcast = useCallback((payload: SupportRealtimePayload) => {
    eventListeners.current.forEach(listener => {
      try {
        listener(payload);
      } catch {
        // A single broken subscriber must not stop the others.
      }
    });
  }, []);

  const refreshUnread = useCallback(async () => {
    const token = userInfo?.token;
    const socket = socketRef.current;
    if (!isAuthenticated || !token || !socket?.connected) return;
    const sequence = ++requestSequence.current;
    const response: { status: number; data?: SupportUnreadSummary } =
      await socket.timeout(5000).emitWithAck("support:get-unread");
    if (
      sequence === requestSequence.current &&
      activeToken.current === token &&
      socketRef.current === socket &&
      socket.connected &&
      response?.status === 200 &&
      response.data
    ) {
      setUserUnreadCount(response.data.userUnreadCount ?? 0);
      setAdminUnreadCount(response.data.adminUnreadCount ?? 0);
    }
  }, [isAuthenticated, userInfo?.token]);

  useEffect(() => {
    requestSequence.current += 1;
    setUserUnreadCount(0);
    setAdminUnreadCount(0);
    if (!isAuthenticated || !userInfo?.token) return;

    let socket: Socket | null = io(API_BASE_URL === "/api" ? window.location.origin : API_BASE_URL, {
      path: "/socket.io",
      transports: ["polling", "websocket"],
      auth: { token: userInfo.token },
      reconnection: true,
    });
    socketRef.current = socket;

    // Debounced reconciliation for the unread badge. Message delivery itself
    // is handled by subscribers applying the payload — never by refetching.
    const invalidateSupport = () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      refreshTimer.current = setTimeout(() => {
        setSupportRevision(current => current + 1);
        refreshUnread().catch(() => {});
      }, 120);
    };

    const handleConnect = () => {
      setConnected(true);
      window.dispatchEvent(new Event("plan-invitations:changed"));
      broadcast({ event: 'support:resync' });
      refreshUnread().catch(() => {});
    };
    const handleDisconnect = () => {
      requestSequence.current += 1;
      setConnected(false);
    };
    const handleError = (error: Error) => {
      setConnected(false);
      console.warn('[support] Socket connection failed:', error.message);
    };

    const handleSupportEvent = (payload?: SupportRealtimePayload) => {
      if (payload?.event === "support:unread") {
        invalidateSupport();
        return;
      }
      const message = payload?.message as { attachment?: string } | undefined;
      broadcast(message?.attachment ? {
        ...payload,
        message: { ...message, attachment: supportAttachmentUrl(message.attachment) },
      } : payload ?? {});
    };

    // Socket.IO is the fallback channel when browser push (FCM/VAPID) cannot
    // deliver a support reply. Only surface messages from the other party.
    const handleSupportMessage = (payload?: {
      message?: { id?: number | string; senderId?: string; senderRole?: string; body?: string };
      ticket?: { id?: number | string; userId?: string; subject?: string };
    }) => {
      const fromOtherParty =
        !payload?.message?.senderId || payload.message.senderId !== userInfo?.id;
      const fromUser = payload?.message?.senderRole === 'user';
      const audience = Number(userInfo?.userRole) === 1 && fromUser ? 'admin' : 'user';
      const isRecipient = audience === 'admin' || (payload?.message?.senderRole === 'admin'
        && (Number(userInfo?.userRole) !== 1 || payload?.ticket?.userId === userInfo?.id));
      if (fromOtherParty && isRecipient && payload?.message?.id && payload?.ticket?.id) {
        window.dispatchEvent(
          new CustomEvent("support:notify", {
            detail: {
              title: audience === 'admin'
                ? `Support: ${payload?.ticket?.subject || "New message"}`
                : `${APP_NAME} Support replied`,
              body: payload?.message?.body || 'New support attachment. Open the conversation to view it.',
              data: { kind: 'support-message', audience, ticketId: payload?.ticket?.id,
                messageId: payload?.message?.id, notificationId: `support-message-${payload?.message?.id}` },
            },
          }),
        );
      }
      handleSupportEvent(payload);
    };
    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      setSupportRevision(current => current + 1);
      broadcast({ event: "support:resync" });
      refreshUnread().catch(() => {});
    };
    socket.on("notification:new", (payload?: { title?: string; body?: string; data?: { kind?: string; invite?: string } }) => {
      const invite = payload?.data?.invite;
      if (payload?.data?.kind !== "plan-invitation" || !invite) return;
      window.dispatchEvent(new Event("plan-invitations:changed"));
      const { dismiss } = toast({
        title: payload.title,
        description: payload.body,
        action: <ToastAction altText="View invitation" asChild>
          <Link to={`/sower?${new URLSearchParams({ invite })}`} onClick={() => dismiss()}>View invitation</Link>
        </ToastAction>,
      });
    });
    // Family/group seat changes are broadcast to the affected member and owner.
    // AuthContext listens for this window event and refreshes entitlement so the
    // UI updates without requiring a sign-out.
    const handleSubscriptionChanged = () => {
      window.dispatchEvent(new Event("subscription:changed"));
    };
    socket.on("subscription:changed", handleSubscriptionChanged);
    socket.on("connect", handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleError);
    socket.on("support:message", handleSupportMessage);
    socket.on("support:receipt", handleSupportEvent);
    socket.on("support:ticket:updated", handleSupportEvent);
    socket.on("support:unread", handleSupportEvent);
    socket.on('support:presence', broadcast);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      if (refreshTimer.current) {
        clearTimeout(refreshTimer.current);
        refreshTimer.current = null;
      }
      socket?.off("connect", handleConnect);
      socket?.off("support:message", handleSupportMessage);
      socket?.off("support:receipt", handleSupportEvent);
      socket?.off("support:ticket:updated", handleSupportEvent);
      socket?.off("support:unread", handleSupportEvent);
      socket?.off("subscription:changed", handleSubscriptionChanged);
      socket?.off('support:presence', broadcast);
      document.removeEventListener("visibilitychange", handleVisibility);
      socket?.disconnect();
      socketRef.current = null;
      setConnected(false);
      socket = null;
    };
  }, [isAuthenticated, userInfo?.token, userInfo?.id, userInfo?.userRole, refreshUnread, broadcast]);

  return (
    <SupportRealtimeContext.Provider
      value={{
        userUnreadCount,
        adminUnreadCount,
        supportRevision,
        refreshUnread,
        subscribe,
        connected,
        syncThread,
      }}
    >
      {children}
    </SupportRealtimeContext.Provider>
  );
}

export function useSupportRealtime() {
  return useContext(SupportRealtimeContext);
}
