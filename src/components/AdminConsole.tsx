import React, { useState } from 'react';
import {
  LayoutDashboard,
  Flag,
  Film,
  Users,
  Scale,
  BookOpen,
  MessageSquareWarning,
  ScrollText,
  Shield,
  ArrowLeft,
  Menu,
  MoreHorizontal,
  X
} from 'lucide-react';
import { Video, Short } from '../data/mockData';
import {
  ADMIN_ROLE_PERMISSIONS,
  AdminPersistedState,
  AdminRole,
  AdminTab,
  CopyrightClaimStatus,
  ModerationReport,
  exportAuditLogsCsv
} from '../types/admin';
import {
  AdminOverviewSection,
  AdminReviewQueueSection,
  AdminContentSection
} from './admin/AdminDashboardContent';
import { AdminUsersSection } from './admin/AdminUsersSection';
import {
  AdminCopyrightSection,
  AdminPoliciesSection,
  AdminAppealsSection,
  AdminAuditLogsSection,
  AdminRolesSection,
  GuidelinesDrawer
} from './admin/AdminGovernanceSections';

interface AdminConsoleProps {
  adminState: AdminPersistedState;
  videos: Video[];
  shorts: Short[];
  onBackToWeTube: () => void;
  onChangeRole: (role: AdminRole) => void;
  onOpenClaimModal: () => void;
  onUpdateReportsStatus: (ids: string[], status: ModerationReport['status'], note?: string) => void;
  onAssignGroup: (targetId: string, assignee: string) => void;
  onQuickModerateTarget: (report: ModerationReport, action: 'approve' | 'hide' | 'remove') => void;
  onApplyContentAction: Parameters<typeof AdminContentSection>[0]['onApplyContentAction'];
  onApplyUserAction: Parameters<typeof AdminUsersSection>[0]['onApplyUserAction'];
  onUpdateClaimStatus: (claimId: string, status: CopyrightClaimStatus, note?: string, blockYoutubeId?: boolean) => void;
  onToggleClaimLegalHold: (claimId: string) => void;
  onAddBlockedExternal: (youtubeId: string, title: string, reason: string) => void;
  onRemoveBlockedExternal: (youtubeId: string) => void;
  onDecideAppeal: (appealId: string, decision: 'granted' | 'denied', note: string) => void;
  onNotify: (msg: string) => void;
}

const ADMIN_NAV: {
  id: AdminTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'queue', label: 'Review Queue', shortLabel: 'Queue', icon: Flag },
  { id: 'content', label: 'Content', shortLabel: 'Content', icon: Film },
  { id: 'users', label: 'Users', shortLabel: 'Users', icon: Users },
  { id: 'copyright', label: 'Copyright & DMCA', shortLabel: 'DMCA', icon: Scale },
  { id: 'policies', label: 'Policies & Strikes', shortLabel: 'Policy', icon: BookOpen },
  { id: 'appeals', label: 'Appeals', shortLabel: 'Appeals', icon: MessageSquareWarning },
  { id: 'logs', label: 'Audit Logs', shortLabel: 'Logs', icon: ScrollText },
  { id: 'roles', label: 'Team & Roles', shortLabel: 'Roles', icon: Shield }
];

const MOBILE_PRIMARY: AdminTab[] = ['overview', 'queue', 'users', 'copyright'];
const MOBILE_MORE: AdminTab[] = ['content', 'policies', 'appeals', 'logs', 'roles'];

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  adminState,
  videos,
  shorts,
  onBackToWeTube,
  onChangeRole,
  onOpenClaimModal,
  onUpdateReportsStatus,
  onAssignGroup,
  onQuickModerateTarget,
  onApplyContentAction,
  onApplyUserAction,
  onUpdateClaimStatus,
  onToggleClaimLegalHold,
  onAddBlockedExternal,
  onRemoveBlockedExternal,
  onDecideAppeal,
  onNotify
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [focusedContentId, setFocusedContentId] = useState<string | null>(null);

  const openReportsCount = adminState.reports.filter(
    (r) => r.status === 'open' || r.status === 'escalated'
  ).length;
  const pendingAppealsCount = adminState.appeals.filter((a) => a.status === 'pending').length;
  const activeRoleInfo = ADMIN_ROLE_PERMISSIONS[adminState.activeRole];

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileMoreOpen(false);
  };

  const handleExportLogs = () => {
    exportAuditLogsCsv(adminState.auditLogs);
    onNotify('Exported audit logs CSV');
  };

  return (
    <div className="min-h-screen w-full bg-[#0f0f0f] text-[#f1f1f1] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-14 px-3 sm:px-5 bg-[#181818] border-b border-[#272727] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="hidden md:flex w-9 h-9 rounded-full items-center justify-center hover:bg-[#272727] text-[#f1f1f1] cursor-pointer"
            aria-label="Toggle Admin sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('overview')}
            className="flex items-center gap-2 cursor-pointer shrink-0"
          >
            <div className="w-7 h-5 rounded-[5px] bg-[#3ea6ff] flex items-center justify-center text-[#0f0f0f]">
              <Shield className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">WeTube</span>
            <span className="text-xs font-semibold text-[#3ea6ff] border-l border-[#383838] pl-2">
              Admin
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Active Role Switcher Preview */}
          <select
            value={adminState.activeRole}
            onChange={(e) => {
              const r = e.target.value as AdminRole;
              onChangeRole(r);
              onNotify(`Admin preview role: ${ADMIN_ROLE_PERMISSIONS[r].label}`);
            }}
            aria-label="Active Admin role preview"
            className="h-8 px-2.5 rounded-full bg-[#3ea6ff]/15 border border-[#3ea6ff]/40 text-[#3ea6ff] text-[11px] font-semibold outline-none cursor-pointer"
          >
            <option value="super_admin" className="bg-[#212121] text-white">Super Admin</option>
            <option value="moderator" className="bg-[#212121] text-white">Moderator</option>
            <option value="support_staff" className="bg-[#212121] text-white">Support Staff</option>
          </select>

          <button
            type="button"
            onClick={() => setGuidelinesOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#272727] hover:bg-[#383838] text-[11px] font-medium text-white cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#3ea6ff]" />
            Policies
          </button>

          <button
            type="button"
            onClick={onBackToWeTube}
            className="h-8 sm:h-9 px-3 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to WeTube</span>
            <span className="sm:hidden">Exit</span>
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden md:flex flex-col shrink-0 bg-[#181818] border-r border-[#272727] transition-all duration-200 ${
            sidebarOpen ? 'w-60' : 'w-18'
          }`}
        >
          <div className={`p-3 border-b border-[#272727] ${sidebarOpen ? '' : 'text-center'}`}>
            {sidebarOpen ? (
              <div className="p-2.5 rounded-xl bg-[#121212] border border-[#2a2a2a]">
                <div className="text-[10px] uppercase font-semibold text-[#8a8a8a]">Active role</div>
                <div className="text-xs font-bold text-white mt-0.5">{activeRoleInfo.label}</div>
                <div className="text-[10px] text-[#3ea6ff] mt-0.5 truncate">{adminState.activeActorName}</div>
              </div>
            ) : (
              <Shield className="w-5 h-5 text-[#3ea6ff] mx-auto" />
            )}
          </div>

          <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const badge =
                item.id === 'queue'
                  ? openReportsCount
                  : item.id === 'appeals'
                    ? pendingAppealsCount
                    : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  title={item.label}
                  className={`w-full flex items-center ${
                    sidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-0'
                  } py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer relative ${
                    active
                      ? 'bg-[#272727] text-white'
                      : 'text-[#aaaaaa] hover:text-white hover:bg-[#222222]'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 shrink-0 ${active ? 'text-[#3ea6ff]' : ''}`} />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                  {badge > 0 && (
                    <span
                      className={`${
                        sidebarOpen ? 'ml-auto' : 'absolute top-1.5 right-1.5'
                      } min-w-[16px] h-4 px-1 rounded-full bg-[#e1002d] text-white text-[10px] font-bold flex items-center justify-center`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6 pb-24 md:pb-8 bg-[#0f0f0f]">
          <div className="max-w-[1360px] mx-auto">
            {activeTab === 'overview' && (
              <AdminOverviewSection
                adminState={adminState}
                videos={videos}
                shorts={shorts}
                onNavigateTab={handleSelectTab}
                onOpenClaimModal={onOpenClaimModal}
                onExportLogs={handleExportLogs}
                onOpenGuidelines={() => setGuidelinesOpen(true)}
              />
            )}

            {activeTab === 'queue' && (
              <AdminReviewQueueSection
                adminState={adminState}
                onUpdateReportsStatus={onUpdateReportsStatus}
                onAssignGroup={onAssignGroup}
                onQuickModerateTarget={onQuickModerateTarget}
                onOpenContentInTab={(targetId) => {
                  setFocusedContentId(targetId);
                  setActiveTab('content');
                }}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'content' && (
              <AdminContentSection
                adminState={adminState}
                videos={videos}
                shorts={shorts}
                focusedContentId={focusedContentId}
                onClearFocus={() => setFocusedContentId(null)}
                onApplyContentAction={onApplyContentAction}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'users' && (
              <AdminUsersSection
                adminState={adminState}
                onApplyUserAction={onApplyUserAction}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'copyright' && (
              <AdminCopyrightSection
                adminState={adminState}
                videos={videos}
                onOpenClaimModal={onOpenClaimModal}
                onUpdateClaimStatus={onUpdateClaimStatus}
                onToggleClaimLegalHold={onToggleClaimLegalHold}
                onAddBlockedExternal={onAddBlockedExternal}
                onRemoveBlockedExternal={onRemoveBlockedExternal}
                onNotify={onNotify}
              />
            )}

            {activeTab === 'policies' && <AdminPoliciesSection />}

            {activeTab === 'appeals' && (
              <AdminAppealsSection
                adminState={adminState}
                onDecideAppeal={onDecideAppeal}
              />
            )}

            {activeTab === 'logs' && (
              <AdminAuditLogsSection
                adminState={adminState}
                onExportCsv={handleExportLogs}
              />
            )}

            {activeTab === 'roles' && (
              <AdminRolesSection
                activeRole={adminState.activeRole}
                onChangeRole={(r) => {
                  onChangeRole(r);
                  onNotify(`Switched Admin role to ${ADMIN_ROLE_PERMISSIONS[r].label}`);
                }}
              />
            )}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed inset-x-0 bottom-0 z-40 h-16 bg-[#181818] border-t border-[#272727] grid grid-cols-5 items-center px-1">
        {MOBILE_PRIMARY.map((tabId) => {
          const item = ADMIN_NAV.find((n) => n.id === tabId)!;
          const Icon = item.icon;
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => handleSelectTab(tabId)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer relative ${
                active ? 'text-white' : 'text-[#8a8a8a]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#3ea6ff]' : ''}`} />
              <span className="text-[10px] font-medium">{item.shortLabel}</span>
              {tabId === 'queue' && openReportsCount > 0 && (
                <span className="absolute top-1 right-4 min-w-[14px] h-3.5 px-1 rounded-full bg-[#e1002d] text-white text-[9px] font-bold flex items-center justify-center">
                  {openReportsCount}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 cursor-pointer ${
            MOBILE_MORE.includes(activeTab) ? 'text-white' : 'text-[#8a8a8a]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {mobileMoreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/70 flex items-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-[#181818] border-t border-[#2e2e2e] p-4 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#272727]">
              <span className="text-sm font-semibold text-white">Admin sections</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#272727] text-[#aaaaaa]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {MOBILE_MORE.map((tabId) => {
                const item = ADMIN_NAV.find((n) => n.id === tabId)!;
                const Icon = item.icon;
                const active = activeTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => handleSelectTab(tabId)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-medium cursor-pointer ${
                      active
                        ? 'bg-[#272727] text-white border border-[#3ea6ff]/40'
                        : 'bg-[#121212] text-[#cccccc] border border-[#272727]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#3ea6ff]" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Guidelines Slide-Over Drawer */}
      <GuidelinesDrawer isOpen={guidelinesOpen} onClose={() => setGuidelinesOpen(false)} />
    </div>
  );
};
