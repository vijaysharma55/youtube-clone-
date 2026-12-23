import React, { useMemo, useState } from 'react';
import {
  Scale,
  ShieldAlert,
  BookOpen,
  Download,
  Lock,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Search,
  AlertTriangle,
  FileText,
  Shield,
  ExternalLink,
  X
} from 'lucide-react';
import { Video } from '../../data/mockData';
import {
  ADMIN_ROLE_PERMISSIONS,
  AdminAppeal,
  AdminPersistedState,
  AdminRole,
  COMMUNITY_GUIDELINES,
  CopyrightClaim,
  CopyrightClaimStatus,
  extractYoutubeIdFromInput
} from '../../types/admin';

/* =========================================================================
   4. COPYRIGHT SAFETY & DMCA TAKEDOWN WORKFLOW
   ========================================================================= */

interface CopyrightSectionProps {
  adminState: AdminPersistedState;
  videos: Video[];
  onOpenClaimModal: () => void;
  onUpdateClaimStatus: (claimId: string, status: CopyrightClaimStatus, note?: string, blockYoutubeId?: boolean) => void;
  onToggleClaimLegalHold: (claimId: string) => void;
  onAddBlockedExternal: (youtubeId: string, title: string, reason: string) => void;
  onRemoveBlockedExternal: (youtubeId: string) => void;
  onNotify: (msg: string) => void;
}

export const AdminCopyrightSection: React.FC<CopyrightSectionProps> = ({
  adminState,
  videos,
  onOpenClaimModal,
  onUpdateClaimStatus,
  onToggleClaimLegalHold,
  onAddBlockedExternal,
  onRemoveBlockedExternal,
  onNotify
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const [blockInput, setBlockInput] = useState('');
  const [blockTitle, setBlockTitle] = useState('');
  const [counterDraftId, setCounterDraftId] = useState<string | null>(null);
  const [counterNote, setCounterNote] = useState('');

  // Duplicate external YouTube ID check across live videos
  const duplicateExternals = useMemo(() => {
    const counts = new Map<string, Video[]>();
    videos
      .filter((v) => v.source === 'external' && v.youtubeId)
      .forEach((v) => {
        const key = v.youtubeId!;
        counts.set(key, [...(counts.get(key) || []), v]);
      });
    return Array.from(counts.entries()).filter(([, list]) => list.length > 1);
  }, [videos]);

  const repeatOffenders = adminState.users.filter(
    (u) => u.strikes.filter((s) => s.active).length >= 1
  );

  const statusColor = (s: CopyrightClaimStatus) => {
    if (s === 'removed' || s === 'counter_notice_window') return 'bg-[#e1002d]/20 text-[#ff6b6b]';
    if (s === 'counter_notice_received' || s === 'completeness_check') return 'bg-[#eab308]/20 text-[#eab308]';
    if (s === 'restored' || s === 'retracted') return 'bg-[#2ba640]/20 text-[#2ba640]';
    return 'bg-[#272727] text-[#cccccc]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Copyright & DMCA safety</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Native and external-embed takedown workflow, counter-notices, repeat offenders, and blocked IDs
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenClaimModal}
          className="px-4 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New copyright claim
        </button>
      </div>

      {/* Safe-Harbor Disclaimer Banner */}
      <div className="p-4 rounded-[16px] bg-[#181818] border border-[#3ea6ff]/30 flex items-start gap-3 text-xs">
        <Scale className="w-5 h-5 text-[#3ea6ff] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-white">External source liability disclaimer & safe-harbor workflow</div>
          <p className="text-[#cccccc] leading-relaxed">
            Videos tagged <span className="text-[#3ea6ff] font-semibold">External Embed</span> stream directly from YouTube servers and are never downloaded, rehosted, or modified by WeTube. Valid notices immediately disable the WeTube listing and iframe while preserving audit-ready timestamps and a 10–14 business day counter-notice path.
          </p>
        </div>
      </div>

      {/* Duplicate External Link Detector */}
      {duplicateExternals.length > 0 && (
        <div className="p-4 rounded-[16px] bg-[#eab308]/10 border border-[#eab308]/40 space-y-2 text-xs">
          <div className="font-semibold text-[#eab308] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Duplicate external YouTube links detected ({duplicateExternals.length})
          </div>
          {duplicateExternals.map(([ytId, list]) => (
            <div key={ytId} className="text-[#f5e3a3]">
              ID <span className="font-mono font-bold">{ytId}</span> appears in {list.length} listings:{' '}
              {list.map((v) => v.title).join(' • ')}
            </div>
          ))}
        </div>
      )}

      {/* Claims Workflow List */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-white">
          Claims & takedown workflow ({adminState.copyrightClaims.length})
        </h2>
        {adminState.copyrightClaims.map((clm: CopyrightClaim) => (
          <div
            key={clm.id}
            className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-[#3ea6ff]">{clm.id}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${statusColor(clm.status)}`}>
                    {clm.status.replace(/_/g, ' ')}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      clm.targetSource === 'external'
                        ? 'bg-[#3ea6ff]/15 text-[#3ea6ff]'
                        : 'bg-[#2ba640]/15 text-[#2ba640]'
                    }`}
                  >
                    {clm.targetSource === 'external' ? `External Embed${clm.targetYoutubeId ? ` (${clm.targetYoutubeId})` : ''}` : 'Native Upload'}
                  </span>
                  {clm.legalHold && (
                    <span className="px-2 py-0.5 rounded bg-[#eab308]/20 text-[#eab308] text-[10px] font-semibold inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Legal Hold
                    </span>
                  )}
                </div>
                <div className="text-sm font-semibold text-white">{clm.targetTitle}</div>
                <div className="text-[11px] text-[#aaaaaa]">
                  Claimant: <span className="text-white">{clm.claimantName}</span> ({clm.claimantOrg}) • Uploader: {clm.uploaderHandle}
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#717171]">{clm.submittedAt}</span>
            </div>

            <div className="p-3 rounded-xl bg-[#121212] border border-[#242424] space-y-1 text-[11px] text-[#cccccc]">
              <div><span className="text-[#8a8a8a]">Original work:</span> {clm.originalWorkDescription}</div>
              {clm.timestampRange && <div><span className="text-[#8a8a8a]">Timestamp:</span> {clm.timestampRange}</div>}
              <div><span className="text-[#8a8a8a]">E-signature:</span> <span className="italic font-serif text-white">{clm.signature}</span></div>
              {clm.notes && <div><span className="text-[#8a8a8a]">Case note:</span> {clm.notes}</div>}
              {clm.targetSource === 'external' && (
                <div className="text-[#3ea6ff] flex items-center gap-1 pt-0.5">
                  <ExternalLink className="w-3 h-3" />
                  Disabling removes the WeTube listing only; claimant may also report upstream on YouTube.
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!perms.canProcessCopyright}
                onClick={() => onUpdateClaimStatus(clm.id, 'removed', 'Verified notice — content disabled & strike logged', clm.targetSource === 'external')}
                className="px-3 py-1.5 rounded-full bg-[#e1002d]/20 hover:bg-[#e1002d]/30 disabled:opacity-40 text-[#ff6b6b] text-[11px] font-semibold cursor-pointer"
              >
                Approve Takedown{clm.targetSource === 'external' ? ' & Block ID' : ''}
              </button>
              <button
                type="button"
                disabled={!perms.canProcessCopyright}
                onClick={() => onUpdateClaimStatus(clm.id, 'incomplete', 'Missing required proof or legal details')}
                className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#cccccc] text-[11px] cursor-pointer"
              >
                Mark Incomplete
              </button>
              <button
                type="button"
                disabled={!perms.canProcessCopyright}
                onClick={() => {
                  setCounterDraftId(counterDraftId === clm.id ? null : clm.id);
                  setCounterNote('');
                }}
                className="px-3 py-1.5 rounded-full bg-[#eab308]/15 hover:bg-[#eab308]/25 disabled:opacity-40 text-[#eab308] text-[11px] font-medium cursor-pointer"
              >
                Log Counter-Notice
              </button>
              <button
                type="button"
                disabled={!perms.canProcessCopyright}
                onClick={() => onUpdateClaimStatus(clm.id, 'retracted', 'Claimant retracted notice — content restored')}
                className="px-3 py-1.5 rounded-full bg-[#2ba640]/15 hover:bg-[#2ba640]/25 disabled:opacity-40 text-[#2ba640] text-[11px] font-medium cursor-pointer"
              >
                Retract & Restore
              </button>
              <button
                type="button"
                disabled={!perms.canToggleLegalHold}
                onClick={() => onToggleClaimLegalHold(clm.id)}
                className="px-3 py-1.5 rounded-full bg-[#272727] hover:bg-[#383838] disabled:opacity-40 text-[#eab308] text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Lock className="w-3 h-3" /> {clm.legalHold ? 'Lift Hold' : 'Legal Hold'}
              </button>
            </div>

            {counterDraftId === clm.id && (
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#272727]">
                <input
                  type="text"
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  placeholder="Enter counter-notice summary (starts 10–14 business day hold)..."
                  className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateClaimStatus(
                      clm.id,
                      'counter_notice_received',
                      counterNote.trim() || 'Formal counter-notice forwarded to claimant (14-day hold).'
                    );
                    setCounterDraftId(null);
                  }}
                  className="px-4 py-2 rounded-full bg-[#eab308] text-[#0f0f0f] font-bold cursor-pointer"
                >
                  Record Counter-Notice
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Repeat Offender Tracker + External ID Blocklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#ff6b6b]" />
            Repeat offender tracker
          </h2>
          {repeatOffenders.length === 0 ? (
            <p className="text-[#8a8a8a]">No accounts with active strikes.</p>
          ) : (
            <div className="space-y-2">
              {repeatOffenders.map((u) => {
                const count = u.strikes.filter((s) => s.active).length;
                return (
                  <div key={u.id} className="p-3 rounded-xl bg-[#121212] border border-[#242424] flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">{u.name} <span className="text-[#8a8a8a] font-normal">{u.handle}</span></div>
                      <div className="text-[11px] text-[#8a8a8a]">
                        External ratio: {u.externalVideosCount}/{u.videosCount} videos • {u.reportsReceivedCount} reports
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${count >= 2 ? 'bg-[#e1002d]/20 text-[#ff6b6b]' : 'bg-[#eab308]/20 text-[#eab308]'}`}>
                      {count} / 3 strikes
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-white">
            External video ID blocklist ({adminState.blockedExternalIds.length})
          </h2>
          <p className="text-[11px] text-[#8a8a8a]">
            Blocked YouTube IDs cannot be re-submitted via &quot;Upload via YouTube Link&quot;.
          </p>
          <div className="space-y-2">
            {adminState.blockedExternalIds.map((b) => (
              <div key={b.youtubeId} className="p-3 rounded-xl bg-[#121212] border border-[#242424] flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono font-semibold text-[#ff8a8a]">{b.youtubeId}</div>
                  <div className="text-white truncate">{b.titleSnapshot}</div>
                  <div className="text-[10px] text-[#717171]">{b.policyCode} • {b.blockedAt}</div>
                </div>
                {perms.canBlocklistExternal && (
                  <button
                    type="button"
                    onClick={() => onRemoveBlockedExternal(b.youtubeId)}
                    className="p-1.5 rounded-lg hover:bg-[#e1002d]/20 text-[#aaaaaa] hover:text-[#ff6b6b] cursor-pointer"
                    title="Remove from blocklist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#272727] flex flex-col gap-2">
            <input
              type="text"
              disabled={!perms.canBlocklistExternal}
              value={blockInput}
              onChange={(e) => setBlockInput(e.target.value)}
              placeholder="YouTube URL or 11-char video ID"
              className="w-full min-h-[36px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white disabled:opacity-50 outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                disabled={!perms.canBlocklistExternal}
                value={blockTitle}
                onChange={(e) => setBlockTitle(e.target.value)}
                placeholder="Reference label (e.g. Stolen live clip)"
                className="flex-1 min-h-[36px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white disabled:opacity-50 outline-none"
              />
              <button
                type="button"
                disabled={!perms.canBlocklistExternal}
                onClick={() => {
                  const id = extractYoutubeIdFromInput(blockInput);
                  if (!id) {
                    onNotify('Enter a valid YouTube URL or 11-character ID.');
                    return;
                  }
                  onAddBlockedExternal(id, blockTitle.trim() || 'Blocked External Listing', 'Added by Super Admin copyright policy');
                  setBlockInput('');
                  setBlockTitle('');
                }}
                className="px-4 py-1.5 rounded-full bg-white hover:bg-[#e5e5e5] disabled:opacity-40 text-[#0f0f0f] font-semibold cursor-pointer"
              >
                Block ID
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   5. POLICY ENFORCEMENT & STRIKE ESCALATION RULES
   ========================================================================= */

export const AdminPoliciesSection: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Policy enforcement & strikes</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Standardized Community Guidelines codes, rolling 90-day strike rules, and escalation triggers
        </p>
      </div>

      {/* Strike Ladder */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {[
          { step: 'Warning', badge: 'Pre-Strike', color: '#3ea6ff', desc: 'First minor violation. Educational alert sent; zero restriction. Clears after 90 days.' },
          { step: 'Strike 1', badge: '7-day pause', color: '#eab308', desc: 'Blocks uploads, Shorts, external links, and live streams for 7 days. Item removed.' },
          { step: 'Strike 2', badge: '14-day pause', color: '#ff8c42', desc: 'Two strikes in 90 days. 14-day posting pause plus monetization pause warning.' },
          { step: 'Strike 3', badge: 'Termination', color: '#ff6b6b', desc: 'Escalates to Super Admin for final sign-off and permanent channel ban.' }
        ].map((s) => (
          <div key={s.step} className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">{s.step}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: `${s.color}22`, color: s.color }}>
                {s.badge}
              </span>
            </div>
            <p className="text-[11px] text-[#aaaaaa] leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* Escalation Rules */}
      <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-5 space-y-2.5 text-xs">
        <h2 className="text-sm font-semibold text-white">Automatic escalation rules</h2>
        <ul className="space-y-1.5 text-[#cccccc] list-disc pl-5">
          <li>Strike 3, permanent bans, counter-notice restorations, and legal holds always escalate to <strong className="text-white">Super Admin</strong>.</li>
          <li>Zero-tolerance safety offenses (child safety, credible real-world threats) bypass Warning/Strike 1 straight to emergency suspension.</li>
          <li>Any video receiving more than 10 unique reports inside 1 hour triggers an immediate Trust & Safety priority alert.</li>
          <li>Appeals are flagged if assigned to the original moderator to maintain independent review.</li>
        </ul>
      </div>

      {/* Guidelines Reference Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {COMMUNITY_GUIDELINES.map((g) => (
          <div key={g.code} className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">{g.title}</h3>
              <span className="px-2 py-0.5 rounded bg-[#272727] font-mono text-[10px] font-bold text-[#3ea6ff]">
                {g.code}
              </span>
            </div>
            <p className="text-[#cccccc] leading-relaxed">{g.summary}</p>
            <div className="space-y-1 pt-2 border-t border-[#272727] text-[11px]">
              <div><span className="text-[#2ba640] font-semibold">Allowed:</span> {g.allowedExample}</div>
              <div><span className="text-[#ff6b6b] font-semibold">Violates:</span> {g.violatingExample}</div>
              <div><span className="text-[#eab308] font-semibold">Default penalty:</span> {g.defaultPenalty}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================================
   6. APPEALS QUEUE (INDEPENDENT REVIEW RULE)
   ========================================================================= */

interface AppealsSectionProps {
  adminState: AdminPersistedState;
  onDecideAppeal: (appealId: string, decision: 'granted' | 'denied', note: string) => void;
}

export const AdminAppealsSection: React.FC<AppealsSectionProps> = ({
  adminState,
  onDecideAppeal
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Appeals queue</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Creators can appeal enforcement decisions within 30 days. Linked live with Creator Studio Alerts.
        </p>
      </div>

      <div className="space-y-3">
        {adminState.appeals.length === 0 ? (
          <div className="bg-[#181818] border border-[#272727] rounded-[16px] p-10 text-center text-xs text-[#8a8a8a]">
            No appeals submitted yet.
          </div>
        ) : (
          adminState.appeals.map((apl: AdminAppeal) => {
            const sameActorWarning =
              apl.status === 'pending' &&
              apl.originalActor.toLowerCase().includes(adminState.activeActorName.split(' ')[0].toLowerCase());
            return (
              <div key={apl.id} className="bg-[#181818] border border-[#272727] rounded-[16px] p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[#3ea6ff] font-semibold">{apl.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        apl.status === 'granted'
                          ? 'bg-[#2ba640]/20 text-[#2ba640]'
                          : apl.status === 'denied'
                            ? 'bg-[#e1002d]/20 text-[#ff6b6b]'
                            : 'bg-[#eab308]/20 text-[#eab308]'
                      }`}>
                        {apl.status}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#272727] font-mono text-[10px] text-[#e5e5e5]">
                        {apl.policyCode}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white">{apl.targetTitle}</div>
                    <div className="text-[11px] text-[#8a8a8a]">
                      Appellant: {apl.appellantHandle} • Original action: {apl.originalAction} by {apl.originalActor}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-[#717171]">{apl.submittedAt}</span>
                </div>

                {sameActorWarning && (
                  <div className="p-2.5 rounded-lg bg-[#eab308]/12 border border-[#eab308]/35 text-[11px] text-[#eab308] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Independent review notice: You originally issued this action. Assign another reviewer if possible.
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#121212] border border-[#242424] text-[#e5e5e5] space-y-1">
                  <div><span className="text-[#8a8a8a]">Creator statement:</span> {apl.statement}</div>
                  {apl.evidenceNote && <div className="text-[11px] text-[#aaaaaa]">Context: {apl.evidenceNote}</div>}
                </div>

                {apl.status === 'pending' ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      disabled={!perms.canReviewAppeals}
                      value={decisionNotes[apl.id] || ''}
                      onChange={(e) => setDecisionNotes((p) => ({ ...p, [apl.id]: e.target.value }))}
                      placeholder="Explanatory closing note for creator..."
                      className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white disabled:opacity-50 outline-none"
                    />
                    <button
                      type="button"
                      disabled={!perms.canReviewAppeals}
                      onClick={() =>
                        onDecideAppeal(
                          apl.id,
                          'granted',
                          decisionNotes[apl.id]?.trim() || 'Appeal granted — decision reversed and content restored.'
                        )
                      }
                      className="px-4 py-2 rounded-full bg-[#2ba640]/20 hover:bg-[#2ba640]/30 disabled:opacity-40 text-[#2ba640] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Grant
                    </button>
                    <button
                      type="button"
                      disabled={!perms.canReviewAppeals}
                      onClick={() =>
                        onDecideAppeal(
                          apl.id,
                          'denied',
                          decisionNotes[apl.id]?.trim() || 'Appeal reviewed and original policy decision upheld.'
                        )
                      }
                      className="px-4 py-2 rounded-full bg-[#e1002d]/20 hover:bg-[#e1002d]/30 disabled:opacity-40 text-[#ff6b6b] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Deny
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] text-[#aaaaaa]">
                    Decision by <span className="text-white">{apl.reviewedBy}</span>: {apl.decisionNote}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   7. IMMUTABLE AUDIT LOGS + CSV EXPORT + COMPLIANCE PACKET
   ========================================================================= */

interface AuditLogsSectionProps {
  adminState: AdminPersistedState;
  onExportCsv: () => void;
}

export const AdminAuditLogsSection: React.FC<AuditLogsSectionProps> = ({
  adminState,
  onExportCsv
}) => {
  const perms = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];
  const [search, setSearch] = useState('');
  const [policyFilter, setPolicyFilter] = useState('all');
  const [packetOpen, setPacketOpen] = useState(false);

  const filtered = useMemo(() => {
    return adminState.auditLogs.filter((l) => {
      if (policyFilter !== 'all' && l.policyCode !== policyFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          l.actionType.toLowerCase().includes(q) ||
          l.actorName.toLowerCase().includes(q) ||
          l.targetLabel.toLowerCase().includes(q) ||
          l.targetId.toLowerCase().includes(q) ||
          (l.creatorReason || '').toLowerCase().includes(q) ||
          (l.internalNote || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [adminState.auditLogs, search, policyFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Immutable audit logs</h1>
          <p className="text-xs text-[#aaaaaa] mt-0.5">
            Append-only enforcement history with two-layer explanations (creator notice vs internal note)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPacketOpen(true)}
            className="px-3.5 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#3ea6ff]" />
            Compliance packet
          </button>
          <button
            type="button"
            disabled={!perms.canExportLogs}
            onClick={onExportCsv}
            className="px-4 py-2 rounded-full bg-white hover:bg-[#e5e5e5] disabled:opacity-40 text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#717171] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action, target ID, creator reason, or internal note..."
            className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none focus:border-[#3ea6ff]"
          />
        </div>
        <select
          value={policyFilter}
          onChange={(e) => setPolicyFilter(e.target.value)}
          className="min-h-[38px] px-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-xs text-white outline-none"
        >
          <option value="all" className="bg-[#212121]">All policy codes</option>
          {COMMUNITY_GUIDELINES.map((g) => (
            <option key={g.code} value={g.code} className="bg-[#212121]">{g.code}</option>
          ))}
        </select>
      </div>

      <div className="space-y-2.5">
        {filtered.map((l) => (
          <div key={l.id} className="bg-[#181818] border border-[#272727] rounded-[14px] p-4 text-xs space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] text-[#717171]">{l.id}</span>
                <span className="font-bold text-white">{l.actionType.replace(/_/g, ' ')}</span>
                {l.policyCode && (
                  <span className="px-1.5 py-0.5 rounded bg-[#272727] font-mono text-[10px] text-[#3ea6ff]">
                    {l.policyCode}
                  </span>
                )}
                {l.batchId && (
                  <span className="px-1.5 py-0.5 rounded bg-[#eab308]/15 text-[#eab308] text-[10px] font-mono">
                    Batch {l.batchId}
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] text-[#717171]">{l.timestampUtc}</span>
            </div>
            <div className="text-[#cccccc]">
              <span className="text-white font-medium">{l.actorName}</span> → {l.targetLabel} ({l.stateChange})
            </div>
            {l.creatorReason && (
              <div className="text-[11px] text-[#aaaaaa]">
                <span className="text-[#3ea6ff] font-semibold">Creator notice:</span> {l.creatorReason}
              </div>
            )}
            {l.internalNote && (
              <div className="text-[11px] text-[#8a8a8a]">
                <span className="text-[#eab308] font-semibold">Internal note:</span> {l.internalNote}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Compliance Packet Modal */}
      {packetOpen && (
        <div
          className="fixed inset-0 z-[120] bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPacketOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#212121] border border-[#303030] rounded-[20px] p-5 space-y-3 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#303030] pb-2">
              <span className="text-sm font-semibold text-white">Audit-Ready Compliance Packet</span>
              <button type="button" onClick={() => setPacketOpen(false)} className="text-[#aaaaaa] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-xl bg-[#121212] border border-[#2d2d2d] space-y-2 text-[#cccccc]">
              <div><strong className="text-white">Total immutable log entries:</strong> {adminState.auditLogs.length}</div>
              <div><strong className="text-white">Active legal holds (items):</strong> {Object.values(adminState.contentRecords).filter((c) => c.legalHold).length}</div>
              <div><strong className="text-white">Active legal holds (claims):</strong> {adminState.copyrightClaims.filter((c) => c.legalHold).length}</div>
              <div><strong className="text-white">External IDs blocklisted:</strong> {adminState.blockedExternalIds.length}</div>
              <div><strong className="text-white">DMCA-style notices archived:</strong> {adminState.copyrightClaims.length}</div>
              <p className="text-[11px] text-[#8a8a8a] pt-1">
                WeTube stores immutable UTC timestamps, snapshots of uploader handles and external YouTube IDs at takedown time, and separates public creator notices from internal staff notes.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   8. ROLE-BASED ACCESS CONTROL (RBAC) MATRIX & SWITCHER
   ========================================================================= */

interface RolesSectionProps {
  activeRole: AdminRole;
  onChangeRole: (role: AdminRole) => void;
}

export const AdminRolesSection: React.FC<RolesSectionProps> = ({
  activeRole,
  onChangeRole
}) => {
  const rows: { label: string; super_admin: string; moderator: string; support_staff: string }[] = [
    { label: 'View Dashboard & KPIs', super_admin: 'Full', moderator: 'Full', support_staff: 'Read-only' },
    { label: 'Hide / Suspend Content', super_admin: 'Yes', moderator: 'Yes', support_staff: 'No' },
    { label: 'Hard Delete / Blocklist External ID', super_admin: 'Yes', moderator: 'Escalate', support_staff: 'No' },
    { label: 'Warn User / Temp Restrict', super_admin: 'Yes', moderator: 'Up to 30d', support_staff: 'Warn only' },
    { label: 'Permanent Account Ban', super_admin: 'Yes (Dual-Confirm)', moderator: 'Request only', support_staff: 'No' },
    { label: 'Process Copyright & Takedowns', super_admin: 'Yes', moderator: 'Intake & Verify', support_staff: 'View only' },
    { label: 'Issue Rolling 90d Strikes', super_admin: 'Yes', moderator: 'Strike 1–2', support_staff: 'No' },
    { label: 'Review Appeals', super_admin: 'Yes', moderator: 'Strike 1–2', support_staff: 'View only' },
    { label: 'Legal Hold Toggle & Audit Export', super_admin: 'Yes', moderator: 'No', support_staff: 'No' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">Staff roles & access control</h1>
        <p className="text-xs text-[#aaaaaa] mt-0.5">
          Preview Admin Console permissions as Super Admin, Moderator, or Support Staff
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(['super_admin', 'moderator', 'support_staff'] as AdminRole[]).map((role) => {
          const info = ADMIN_ROLE_PERMISSIONS[role];
          const active = activeRole === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => onChangeRole(role)}
              className={`p-4 rounded-[16px] border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#3ea6ff]/15 border-[#3ea6ff]'
                  : 'bg-[#181818] border-[#272727] hover:border-[#444]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-bold text-white">
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#3ea6ff]" />
                  {info.label}
                </span>
                {active && (
                  <span className="px-2 py-0.5 rounded-full bg-[#3ea6ff] text-[#0f0f0f] text-[10px] font-bold">
                    Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#aaaaaa] mt-1.5 leading-relaxed">{info.summary}</p>
            </button>
          );
        })}
      </div>

      <div className="bg-[#181818] border border-[#272727] rounded-[16px] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[540px]">
          <thead className="border-b border-[#272727] text-[#8a8a8a] text-[11px] uppercase">
            <tr>
              <th className="p-3">Capability</th>
              <th className="p-3">Super Admin</th>
              <th className="p-3">Moderator</th>
              <th className="p-3">Support Staff</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242424]">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="p-3 font-medium text-white">{r.label}</td>
                <td className="p-3 text-[#2ba640]">{r.super_admin}</td>
                <td className="p-3 text-[#eab308]">{r.moderator}</td>
                <td className="p-3 text-[#aaaaaa]">{r.support_staff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================================
   9. COMMUNITY GUIDELINES SLIDE-OVER DRAWER
   ========================================================================= */

export const GuidelinesDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[130] bg-black/70 flex justify-end" onClick={onClose}>
      <div
        className="w-full max-w-md h-full bg-[#181818] border-l border-[#2e2e2e] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#272727] flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-white text-sm">
            <BookOpen className="w-4 h-4 text-[#3ea6ff]" />
            Community Guidelines Quick Reference
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full hover:bg-[#272727] flex items-center justify-center text-[#aaaaaa] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          {COMMUNITY_GUIDELINES.map((g) => (
            <div key={g.code} className="p-3.5 rounded-xl bg-[#121212] border border-[#272727] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{g.title}</span>
                <span className="font-mono text-[10px] text-[#3ea6ff] font-bold">{g.code}</span>
              </div>
              <p className="text-[#cccccc] text-[11px]">{g.summary}</p>
              <div className="text-[11px] text-[#eab308]">Penalty: {g.defaultPenalty}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
