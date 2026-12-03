import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { useAdminSupportPage } from './useAdminSupportPage';
import type { SupportRealtimePayload } from '../contexts/SupportRealtimeContext';

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  toast: vi.fn(),
  getTickets: vi.fn(),
  getStats: vi.fn(),
  subscribe: vi.fn((_listener: (event: SupportRealtimePayload) => void) => () => {}),
  refreshUnread: vi.fn(),
  syncThread: vi.fn(),
  adminReply: vi.fn(),
  connected: false,
}));

vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.navigate, useLocation: () => ({ search: '' }) }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: mocks.toast }) }));
vi.mock('@/components/Routes/routes', () => ({ routes: { landing: { path: '/' } } }));
vi.mock('@/components/languages/hardcodedTranslate', () => ({ tt: (text: string) => text }));
vi.mock('../contexts/SupportRealtimeContext', () => ({
  useSupportRealtime: () => ({
    connected: mocks.connected,
    subscribe: mocks.subscribe,
    refreshUnread: mocks.refreshUnread,
    syncThread: mocks.syncThread,
  }),
}));
vi.mock('./useSupportAttachment', () => ({
  useSupportAttachment: () => ({
    data: { attachment: null, uploading: false },
    actions: { selectFile: vi.fn(), clear: vi.fn() },
  }),
}));
vi.mock('../services/support-service', () => ({
  getAdminSupportTickets: mocks.getTickets,
  getSupportStats: mocks.getStats,
  getAdminSupportTicket: vi.fn(),
  adminReplyToTicket: mocks.adminReply,
  updateSupportTicketStatus: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.connected = false;
  mocks.getTickets.mockResolvedValue({ returnCode: 200, returnData: { tickets: [], totalCount: 0 } });
  mocks.getStats.mockResolvedValue({ returnCode: 200, returnData: { unreadCount: 0 } });
});

afterEach(cleanup);

describe('useAdminSupportPage initialization', () => {
  it.each(['unavailable', 'no_devices', 'failed'])('warns when the message saves but push status is %s', async status => {
    const ticket = { id: 7, userId: 'reader', messages: [], adminUnread: false } as any;
    mocks.syncThread.mockResolvedValue({ ticket, presence: { userOnline: false } });
    mocks.adminReply.mockResolvedValue({ returnCode: 200, returnData: { ...ticket, pushDelivery: { sent: 0, status } } });
    const { result } = renderHook(() => useAdminSupportPage());
    await waitFor(() => expect(result.current.data.loading).toBe(false));
    await act(async () => { await result.current.actions.openThread(ticket); });
    act(() => result.current.actions.setReply('Test reply'));
    await act(async () => { await result.current.actions.sendReply(); });
    expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Reply saved — phone notification not sent' }));
  });
  it('renders and loads the inbox without referencing an uninitialized callback', async () => {
    const { result } = renderHook(() => useAdminSupportPage());
    await waitFor(() => expect(result.current.data.loading).toBe(false));
    expect(mocks.getTickets).toHaveBeenCalled();
    expect(result.current.data.error).toBeNull();
  });

  it('recovers the inbox when the socket reconnects', async () => {
    const { result, rerender } = renderHook(() => useAdminSupportPage());
    await waitFor(() => expect(result.current.data.loading).toBe(false));
    const calls = mocks.getTickets.mock.calls.length;
    mocks.connected = true;
    rerender();
    act(() => {
      for (const [listener] of mocks.subscribe.mock.calls) listener({ event: 'support:resync' });
    });
    await waitFor(() => expect(mocks.getTickets.mock.calls.length).toBeGreaterThan(calls));
    expect(result.current.data.connected).toBe(true);
  });

  it('shows a pending reply immediately and replaces it on socket confirmation before HTTP completes', async () => {
    const ticket = { id: 7, userId: 'reader', messages: [], adminUnread: false };
    mocks.syncThread.mockResolvedValue({ ticket, presence: { userOnline: false } });
    let finishReply!: (value: unknown) => void;
    mocks.adminReply.mockImplementationOnce(() => new Promise(resolve => { finishReply = resolve; }));
    const { result } = renderHook(() => useAdminSupportPage());
    await waitFor(() => expect(result.current.data.loading).toBe(false));
    await act(async () => { await result.current.actions.openThread(ticket); });
    act(() => result.current.actions.setReply('Test reply'));
    let sending!: Promise<void>;
    act(() => { sending = result.current.actions.sendReply(); });
    const pending = result.current.data.activeTicket!.messages[0];
    expect(pending.id).toBeLessThan(0);
    expect(pending.body).toBe('Test reply');

    const confirmed = { ...pending, id: 22 };
    act(() => {
      const subscriber = mocks.subscribe.mock.calls.at(-1)![0];
      subscriber({ event: 'support:message', ticket, message: confirmed });
    });
    expect(result.current.data.activeTicket!.messages.map(message => message.id)).toEqual([22]);

    await act(async () => {
      finishReply({ returnCode: 200, returnData: { ...ticket, messages: [confirmed] } });
      await sending;
    });
    expect(result.current.data.activeTicket!.messages.map(message => message.id)).toEqual([22]);
  });

  it('does not poll the inbox or stats while idle', async () => {
    vi.useFakeTimers();
    try {
      await act(async () => { renderHook(() => useAdminSupportPage()); });
      expect(mocks.getTickets).toHaveBeenCalledTimes(1);
      expect(mocks.getStats).toHaveBeenCalledTimes(1);
      await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
      expect(mocks.getTickets).toHaveBeenCalledTimes(1);
      expect(mocks.getStats).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
