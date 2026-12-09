import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePlanInvitations } from './usePlanInvitations';

const mocks = vi.hoisted(() => ({
  sendPostRequest: vi.fn(),
  useAuth: vi.fn(),
}));

vi.mock('@/services/api', () => ({ sendPostRequest: mocks.sendPostRequest }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: mocks.useAuth }));

describe('usePlanInvitations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useAuth.mockReturnValue({ isAuthenticated: true, userInfo: { id: 'reader', token: 'token-a' } });
    mocks.sendPostRequest.mockResolvedValue({
      returnCode: 200,
      returnData: { invitations: [{ id: 'invite-a', ownerName: 'Plan Owner' }] },
    });
  });

  it('loads saved invitations and refreshes when browser becomes visible', async () => {
    const { result } = renderHook(() => usePlanInvitations());
    await waitFor(() => expect(result.current).toEqual([{ id: 'invite-a', ownerName: 'Plan Owner' }]));
    expect(mocks.sendPostRequest).toHaveBeenCalledWith('subscriptions', 'members', {}, { authorizationToken: 'token-a' });
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(mocks.sendPostRequest).toHaveBeenCalledTimes(2);
  });

  it('shows no invitation badge for signed-out or changed accounts', async () => {
    const { result, rerender } = renderHook(() => usePlanInvitations());
    await waitFor(() => expect(result.current).toHaveLength(1));
    mocks.useAuth.mockReturnValue({ isAuthenticated: false, userInfo: null });
    rerender();
    expect(result.current).toEqual([]);
  });

  it('does not replace newer state with an older response', async () => {
    let resolveFirst!: (value: unknown) => void;
    mocks.sendPostRequest.mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve; }))
      .mockResolvedValueOnce({ returnCode: 200, returnData: { invitations: [{ id: 'new', ownerName: 'New' }] } });
    const { result } = renderHook(() => usePlanInvitations());
    await act(async () => { window.dispatchEvent(new Event('plan-invitations:changed')); });
    await waitFor(() => expect(result.current[0]?.id).toBe('new'));
    await act(async () => resolveFirst({ returnCode: 200, returnData: { invitations: [{ id: 'old', ownerName: 'Old' }] } }));
    expect(result.current[0]?.id).toBe('new');
  });
});
