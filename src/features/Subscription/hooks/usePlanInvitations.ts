import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { sendPostRequest } from "@/services/api";

type Invitation = { id: string; ownerName: string };

export function usePlanInvitations() {
  const { userInfo, isAuthenticated } = useAuth();
  const token = isAuthenticated && userInfo?.userRole !== 1 ? userInfo?.token : undefined;
  const [snapshot, setSnapshot] = useState<{ token: string; invitations: Invitation[] }>();

  useEffect(() => {
    if (!token) {
      setSnapshot(undefined);
      return;
    }
    let active = true;
    let sequence = 0;
    const refresh = () => {
      const request = ++sequence;
      void sendPostRequest<{ invitations: Invitation[] }>("subscriptions", "members", {}, {
        authorizationToken: token,
      }).then(response => {
        if (active && request === sequence && response.returnCode === 200 && response.returnData) {
          setSnapshot({ token, invitations: response.returnData.invitations });
        }
      }).catch(() => {});
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    refresh();
    window.addEventListener("plan-invitations:changed", refresh);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      active = false;
      window.removeEventListener("plan-invitations:changed", refresh);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [token]);

  return snapshot?.token === token ? snapshot?.invitations ?? [] : [];
}
