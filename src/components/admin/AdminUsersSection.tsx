import React, { useMemo, useState } from 'react';
import {
  Search,
  AlertTriangle,
  ShieldBan,
  CheckCircle2,
  Clock,
  Lock,
  X,
  History
} from 'lucide-react';
import {
  ADMIN_ROLE_PERMISSIONS,
  AdminManagedUser,
  AdminPersistedState,
  COMMUNITY_GUIDELINES,
  UserAccountStatus
} from '../../types/admin';

interface AdminUsersSectionProps {
  adminState: AdminPersistedState;
  onApplyUserAction: (payload: {
    userId: string;
    action: 'warn' | 'restrict_uploads' | 'suspend' | 'ban' | 'reinstate' | 'issue_strike' | 'toggle_legal_hold';
    policyCode: string;
    reason: string;
    days?: number;
    strikeKind?: 'community' | 'copyright';
  }) => void;
  onNotify: (msg: string) => void;
}

export const AdminUsersSection: React.FC<AdminUsersSectionProps> = ({
  adminState,
  onApplyUserAction,
  onNotify
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UserAccountStatus>('all');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [policyCode, setPolicyCode] = useState('CG-03');
  const [reason, setReason] = useState('');
  const [days, setDays] = useState(14);
  const [strikeKind, setStrikeKind] = useState<'community' | 'copyright'>('community');
  const [confirmBanCheck, setConfirmBanCheck] = useState(false);

  const filtered = useMemo(() => {
    return adminState.users.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.handle.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [adminState.users, search, statusFilter]);

  const activeUser: AdminManagedUser | null = selectedUserId
    ? adminState.users.find((u) => u.id === selectedUserId) || null
    : null;

  const statusBadge = (s: UserAccountStatus) => {
    if (s === 'active') return 'bg-[#2ba640]/15 text-[#2ba640]';
    if (s === 'banned') return 'bg-[#e1002d]/20 text-[#ff6b6b]';
    if (s === 'suspended' || s === 'restricted') return 'bg-[#eab308]/20 text-[#eab308]';
    return 'bg-[#3ea6ff]/15 text-[#3ea6ff]';
  };

  const trigger = (action: Parameters<AdminUsersSectionProps['onApplyUserAction']>[0]['action']) => {
    if (!activeUser) return;
    if (action === 'ban') {
      if (!perms.canBanUser) {
        onNotify('Permanent bans require Super Admin approval.');
        return;
      }
      if (!confirmBanCheck) {
        onNotify('Check the dual-review confirmation box before banning.');
        return;
      }
    }
    onApplyUserAction({
      userId: activeUser.id,
      action,
      policyCode,
      reason: reason.trim() || `Account action (${action.replace('_', ' ')}) under ${policyCode}.`,
      days,
      strikeKind
    });
    setReason('');
    setConfirmBanCheck(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">User moderation</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Manage warnings, upload restrictions, rolling 90-day strikes, suspensions, bans, and activity timelines
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#717171] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, @handle, email, or ID..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none focus:border-[#3ea6ff]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | UserAccountStatus)}
          className="min-h-[38px] px-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none"
        >
          <option value="all" className="bg-[#212121]">All statuses</option>
          <option value="active" className="bg-[#212121]">Active</option>
          <option value="warned" className="bg-[#212121]">Warned</option>
          <option value="restricted" className="bg-[#212121]">Restricted</option>
          <option value="suspended" className="bg-[#212121]">Suspended</option>
          <option value="banned" className="bg-[#212121]">Banned</option>
        </select>
      </div>

      {/* Directory Table */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[720px]">
          <thead className="border-b border-[#272727] text-[#8a8a8a] text-[11px] uppercase">
            <tr>
              <th className="p-3">Account</th>
              <th className="p-3">Status</th>
              <th className="p-3">Active Strikes</th>
              <th className="p-3">Content (Ext)</th>
              <th className="p-3">Reports Recv / Filed</th>
              <th className="p-3 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242424]">
            {filtered.map((u) => {
              const activeStrikes = u.strikes.filter((s) => s.active).length;
              return (
                <tr key={u.id} className="hover:bg-[#1f1f1f] transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {u.legalHold && <Lock className="w-3 h-3 text-[#eab308]" />}
                        </div>
                        <div className="text-[11px] text-[#8a8a8a]">
                          {u.handle} • {u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${statusBadge(u.status)}`}>
                      {u.status}
                    </span>
                    {u.restrictionUntil && u.status === 'restricted' && (
                      <div className="text-[10px] text-[#8a8a8a] mt-0.5">until {u.restrictionUntil}</div>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`font-semibold ${
                        activeStrikes >= 2
                          ? 'text-[#ff6b6b]'
                          : activeStrikes === 1
                            ? 'text-[#eab308]'
                            : 'text-[#2ba640]'
                      }`}
                    >
                      {activeStrikes} / 3
                    </span>
                  </td>
                  <td className="p-3 text-[#cccccc]">
                    {u.videosCount}V / {u.shortsCount}S{' '}
                    <span className="text-[#3ea6ff]">({u.externalVideosCount} ext)</span>
                  </td>
                  <td className="p-3 text-[#cccccc]">
                    <span className={u.reportsReceivedCount >= 4 ? 'text-[#ff8a8a] font-semibold' : ''}>
                      {u.reportsReceivedCount}
                    </span>{' '}
                    / {u.reportsFiledCount}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUserId(u.id);
                        setConfirmBanCheck(false);
                        setReason('');
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] text-[#3ea6ff] font-medium cursor-pointer"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* User Profile & Enforcement Drawer */}
      {activeUser && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 flex justify-end"
          onClick={() => setSelectedUserId(null)}
        >
          <div
            className="w-full max-w-lg h-full bg-[#181818] border-l border-[#2e2e2e] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#272727] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img src={activeUser.avatar} alt={activeUser.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">{activeUser.name}</div>
                  <div className="text-[11px] text-[#8a8a8a] truncate">
                    {activeUser.handle} • Joined {activeUser.joinedAt}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                className="w-8 h-8 rounded-full hover:bg-[#272727] flex items-center justify-center text-[#aaaaaa] cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Active Strikes */}
              <div className="p-3.5 rounded-xl bg-[#121212] border border-[#272727] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    Active strikes ({activeUser.strikes.filter((s) => s.active).length} / 3)
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${statusBadge(activeUser.status)}`}>
                    {activeUser.status}
                  </span>
                </div>
                {activeUser.strikes.length === 0 ? (
                  <p className="text-[11px] text-[#8a8a8a]">Clean standing — no active strikes.</p>
                ) : (
                  activeUser.strikes.map((st) => (
                    <div key={st.id} className="p-2.5 rounded-lg bg-[#1a1a1a] border border-[#2c2c2c] space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#ff8a8a] uppercase">
                          {st.kind} • {st.policyCode}
                        </span>
                        <span className="text-[#717171]">Expires {st.expiresAt}</span>
                      </div>
                      <div className="text-white font-medium">{st.targetTitle}</div>
                      <div className="text-[#aaaaaa] text-[11px]">{st.reason}</div>
                    </div>
                  ))
                )}
              </div>

              {/* Enforcement Controls */}
              <div className="space-y-3 pt-1 border-t border-[#272727]">
                <div className="font-semibold text-white">Account enforcement</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={policyCode}
                    onChange={(e) => setPolicyCode(e.target.value)}
                    className="min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                  >
                    {COMMUNITY_GUIDELINES.map((g) => (
                      <option key={g.code} value={g.code} className="bg-[#212121]">
                        {g.code} — {g.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                  >
                    <option value={1} className="bg-[#212121]">Restrict 24 hours</option>
                    <option value={7} className="bg-[#212121]">Restrict 7 days</option>
                    <option value={14} className="bg-[#212121]">Restrict 14 days</option>
                    <option value={30} className="bg-[#212121]">Restrict 30 days</option>
                    <option value={90} className="bg-[#212121]">Restrict 90 days</option>
                  </select>
                </div>

                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason / notice sent to creator and recorded in audit log..."
                  className="w-full p-2.5 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none resize-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!perms.canWarnUser}
                    onClick={() => trigger('warn')}
                    className="min-h-[38px] px-3 rounded-xl bg-[#3ea6ff]/15 hover:bg-[#3ea6ff]/25 disabled:opacity-40 text-[#3ea6ff] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Warn user
                  </button>
                  <button
                    type="button"
                    disabled={!perms.canRestrictUser}
                    onClick={() => trigger('restrict_uploads')}
                    className="min-h-[38px] px-3 rounded-xl bg-[#eab308]/15 hover:bg-[#eab308]/25 disabled:opacity-40 text-[#eab308] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" /> Restrict uploads ({days}d)
                  </button>
                  <button
                    type="button"
                    disabled={!perms.canRestrictUser}
                    onClick={() => trigger('suspend')}
                    className="min-h-[38px] px-3 rounded-xl bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#eab308] font-semibold cursor-pointer"
                  >
                    Temp suspend ({days}d)
                  </button>
                  <button
                    type="button"
                    disabled={!perms.canRestrictUser}
                    onClick={() => trigger('reinstate')}
                    className="min-h-[38px] px-3 rounded-xl bg-[#2ba640]/15 hover:bg-[#2ba640]/25 disabled:opacity-40 text-[#2ba640] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reinstate
                  </button>
                </div>

                {/* Issue Strike */}
                <div className="p-3 rounded-xl bg-[#121212] border border-[#272727] flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={strikeKind}
                    onChange={(e) => setStrikeKind(e.target.value as 'community' | 'copyright')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1c1c1c] border border-[#303030] text-white outline-none"
                  >
                    <option value="community" className="bg-[#212121]">Community Strike</option>
                    <option value="copyright" className="bg-[#212121]">Copyright Strike</option>
                  </select>
                  <button
                    type="button"
                    disabled={!perms.canIssueStrike}
                    onClick={() => trigger('issue_strike')}
                    className="px-3.5 py-1.5 rounded-full bg-[#e1002d]/20 hover:bg-[#e1002d]/30 disabled:opacity-40 text-[#ff6b6b] font-semibold cursor-pointer"
                  >
                    Issue Strike (90d)
                  </button>
                </div>

                {/* Super Admin Legal Hold + Permanent Ban Guardrail */}
                <div className="p-3.5 rounded-xl bg-[#e1002d]/10 border border-[#e1002d]/30 space-y-2.5">
                  <label className="flex items-start gap-2 text-[11px] text-[#ffc0c0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={confirmBanCheck}
                      onChange={(e) => setConfirmBanCheck(e.target.checked)}
                      disabled={!perms.canBanUser}
                      className="mt-0.5 accent-[#e1002d]"
                    />
                    <span>
                      Dual-review confirmation: I understand permanent banning hides the channel,
                      pauses monetization, and logs an evasion fingerprint.
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!perms.canBanUser || !confirmBanCheck}
                      onClick={() => trigger('ban')}
                      className="px-4 py-2 rounded-full bg-[#e1002d] hover:bg-[#ff1f4b] disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldBan className="w-3.5 h-3.5" /> Permanently Ban
                    </button>
                    <button
                      type="button"
                      disabled={!perms.canToggleLegalHold}
                      onClick={() => trigger('toggle_legal_hold')}
                      className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#eab308] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" /> {activeUser.legalHold ? 'Lift Legal Hold' : 'Legal Hold'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Chronological User Activity Timeline */}
              <div className="space-y-2.5 pt-2 border-t border-[#272727]">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <History className="w-4 h-4 text-[#3ea6ff]" />
                  User activity history ({activeUser.activity.length})
                </div>
                <div className="space-y-2">
                  {activeUser.activity.map((act) => (
                    <div key={act.id} className="p-2.5 rounded-xl bg-[#121212] border border-[#242424]">
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[#8a8a8a] uppercase">
                        <span>{act.type.replace('_', ' ')}</span>
                        <span className="font-mono">{act.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-[#e5e5e5] mt-1">{act.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
