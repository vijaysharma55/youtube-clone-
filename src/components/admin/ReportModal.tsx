import React, { useState, useEffect } from 'react';
import { X, Flag, ShieldAlert, FileWarning, CheckCircle2 } from 'lucide-react';
import {
  ModerationTargetType,
  REPORT_CATEGORY_META,
  ReportCategory
} from '../../types/admin';

export interface ReportTarget {
  targetType: ModerationTargetType;
  targetId: string;
  targetTitle: string;
  targetChannelHandle: string;
  targetSource: 'native' | 'external';
  targetYoutubeId?: string;
}

interface ReportModalProps {
  isOpen: boolean;
  target: ReportTarget | null;
  onClose: () => void;
  onSubmitReport: (payload: {
    target: ReportTarget;
    category: ReportCategory;
    timestampLabel?: string;
    details: string;
  }) => { ok: boolean; reason?: string };
  onOpenCopyrightClaim?: (target: ReportTarget) => void;
}

const REPORT_CATEGORIES: ReportCategory[] = [
  'copyright',
  'nudity',
  'violence',
  'hate_speech',
  'spam'
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  target,
  onClose,
  onSubmitReport,
  onOpenCopyrightClaim
}) => {
  const [category, setCategory] = useState<ReportCategory>('spam');
  const [timestampLabel, setTimestampLabel] = useState('');
  const [details, setDetails] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCategory('spam');
      setTimestampLabel('');
      setDetails('');
      setErrorMsg(null);
      setSubmitted(false);
    }
  }, [isOpen, target?.targetId]);

  if (!isOpen || !target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSubmitReport({
      target,
      category,
      timestampLabel: timestampLabel.trim() || undefined,
      details: details.trim() || `Reported under ${REPORT_CATEGORY_META[category].label}`
    });
    if (!res.ok) {
      setErrorMsg(res.reason || 'Could not submit report.');
      return;
    }
    setErrorMsg(null);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Report content"
    >
      <div
        className="w-full max-w-md bg-[#212121] border border-[#303030] rounded-[20px] shadow-2xl overflow-hidden text-[#f1f1f1]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#303030] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flag className="w-4.5 h-4.5 text-[#ff6b6b]" />
            <h2 className="text-base font-semibold text-white">
              Report {target.targetType}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#303030] flex items-center justify-center text-[#aaaaaa] hover:text-white cursor-pointer"
            aria-label="Close report dialog"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#2ba640]/15 text-[#2ba640] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-white">Thanks for reporting</h3>
              <p className="text-xs text-[#aaaaaa] leading-relaxed">
                WeTube added this report to the Admin Review Queue under{' '}
                <span className="text-white font-medium">
                  {REPORT_CATEGORY_META[category].label}
                </span>
                . Your identity stays private from the creator.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="p-3 rounded-xl bg-[#181818] border border-[#2d2d2d] space-y-1">
              <div className="text-[11px] text-[#8a8a8a] flex items-center gap-2">
                <span className="uppercase font-semibold">{target.targetType}</span>
                <span>•</span>
                <span>{target.targetChannelHandle}</span>
                {target.targetSource === 'external' && (
                  <span className="px-1.5 py-0.5 rounded bg-[#3ea6ff]/15 text-[#3ea6ff] text-[10px] font-semibold">
                    External Embed
                  </span>
                )}
              </div>
              <div className="text-xs font-medium text-white line-clamp-2">
                {target.targetTitle}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-white">Select a reason</div>
              <div className="space-y-1.5">
                {REPORT_CATEGORIES.map((cat) => {
                  const meta = REPORT_CATEGORY_META[cat];
                  const active = category === cat;
                  return (
                    <label
                      key={cat}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#3ea6ff]/12 border-[#3ea6ff]'
                          : 'bg-[#181818] border-[#2d2d2d] hover:border-[#444]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="report-category"
                        value={cat}
                        checked={active}
                        onChange={() => setCategory(cat)}
                        className="mt-0.5 accent-[#3ea6ff]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white flex items-center gap-2">
                          <span>{meta.label}</span>
                          <span className="text-[10px] font-mono text-[#8a8a8a]">
                            {meta.policyCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#aaaaaa] mt-0.5 leading-snug">
                          {meta.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {category === 'copyright' && onOpenCopyrightClaim && (
              <div className="p-3 rounded-xl bg-[#3ea6ff]/10 border border-[#3ea6ff]/30 flex items-start gap-2.5">
                <FileWarning className="w-4 h-4 text-[#3ea6ff] shrink-0 mt-0.5" />
                <div className="space-y-1.5 text-[11px] text-[#d6ecff]">
                  <p>
                    Are you the copyright owner or authorized agent? File a formal DMCA-style
                    takedown notice for faster review.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCopyrightClaim(target);
                    }}
                    className="font-semibold text-[#3ea6ff] hover:underline cursor-pointer"
                  >
                    Open Copyright Claim Form →
                  </button>
                </div>
              </div>
            )}

            {target.targetType !== 'comment' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white">
                  Timestamp (optional)
                </label>
                <input
                  type="text"
                  value={timestampLabel}
                  onChange={(e) => setTimestampLabel(e.target.value)}
                  placeholder="e.g. 02:14"
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-white">
                Additional details (optional)
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share helpful context for moderators..."
                className="w-full p-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-xs text-white outline-none resize-none"
              />
              <div className="text-right text-[10px] text-[#717171]">{details.length}/500</div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-[#e1002d]/15 border border-[#e1002d]/40 text-xs text-[#ff8a8a] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#303030]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] text-xs font-medium text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#3ea6ff] hover:bg-[#5eb6ff] text-[#0f0f0f] text-xs font-bold cursor-pointer"
              >
                Submit report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
