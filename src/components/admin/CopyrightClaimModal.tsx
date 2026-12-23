import React, { useState, useEffect } from 'react';
import { X, Scale, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ReportTarget } from './ReportModal';
import { extractYoutubeIdFromInput } from '../../types/admin';

interface CopyrightClaimModalProps {
  isOpen: boolean;
  initialTarget?: ReportTarget | null;
  onClose: () => void;
  onSubmitClaim: (claim: {
    claimantName: string;
    claimantOrg: string;
    claimantEmail: string;
    claimantAddress: string;
    relationship: 'owner' | 'authorized_agent';
    targetId: string;
    targetTitle: string;
    targetType: 'video' | 'short';
    targetSource: 'native' | 'external';
    targetYoutubeId?: string;
    uploaderHandle: string;
    timestampRange?: string;
    originalWorkDescription: string;
    proofUrl?: string;
    signature: string;
  }) => string;
}

export const CopyrightClaimModal: React.FC<CopyrightClaimModalProps> = ({
  isOpen,
  initialTarget,
  onClose,
  onSubmitClaim
}) => {
  const [claimantName, setClaimantName] = useState('');
  const [claimantOrg, setClaimantOrg] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [claimantAddress, setClaimantAddress] = useState('');
  const [relationship, setRelationship] = useState<'owner' | 'authorized_agent'>('owner');
  const [targetId, setTargetId] = useState('');
  const [targetTitle, setTargetTitle] = useState('');
  const [targetSource, setTargetSource] = useState<'native' | 'external'>('native');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [uploaderHandle, setUploaderHandle] = useState('@unknown');
  const [timestampRange, setTimestampRange] = useState('');
  const [originalWorkDescription, setOriginalWorkDescription] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [signature, setSignature] = useState('');
  const [swearGoodFaith, setSwearGoodFaith] = useState(false);
  const [swearAccuracy, setSwearAccuracy] = useState(false);
  const [swearAuthority, setSwearAuthority] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedCaseId, setSubmittedCaseId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setClaimantName('');
      setClaimantOrg('');
      setClaimantEmail('');
      setClaimantAddress('');
      setRelationship('owner');
      setTargetId(initialTarget?.targetId || `manual-${Date.now()}`);
      setTargetTitle(initialTarget?.targetTitle || '');
      setTargetSource(initialTarget?.targetSource || 'native');
      setYoutubeInput(initialTarget?.targetYoutubeId || '');
      setUploaderHandle(initialTarget?.targetChannelHandle || '@channel');
      setTimestampRange('');
      setOriginalWorkDescription('');
      setProofUrl('');
      setSignature('');
      setSwearGoodFaith(false);
      setSwearAccuracy(false);
      setSwearAuthority(false);
      setErrorMsg(null);
      setSubmittedCaseId(null);
    }
  }, [isOpen, initialTarget]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimantName.trim() || !claimantEmail.trim() || !claimantAddress.trim()) {
      setErrorMsg('Please complete claimant name, email, and mailing address.');
      return;
    }
    if (!targetTitle.trim() || !originalWorkDescription.trim()) {
      setErrorMsg('Provide target content title and description of the copyrighted work.');
      return;
    }
    if (!swearGoodFaith || !swearAccuracy || !swearAuthority || !signature.trim()) {
      setErrorMsg('All sworn statements and your electronic signature are required.');
      return;
    }
    const extractedYt = targetSource === 'external' ? extractYoutubeIdFromInput(youtubeInput) || undefined : undefined;
    const caseId = onSubmitClaim({
      claimantName: claimantName.trim(),
      claimantOrg: claimantOrg.trim() || claimantName.trim(),
      claimantEmail: claimantEmail.trim(),
      claimantAddress: claimantAddress.trim(),
      relationship,
      targetId: targetId.trim(),
      targetTitle: targetTitle.trim(),
      targetType: initialTarget?.targetType === 'short' ? 'short' : 'video',
      targetSource,
      targetYoutubeId: extractedYt,
      uploaderHandle: uploaderHandle.trim() || '@channel',
      timestampRange: timestampRange.trim() || undefined,
      originalWorkDescription: originalWorkDescription.trim(),
      proofUrl: proofUrl.trim() || undefined,
      signature: signature.trim()
    });
    setErrorMsg(null);
    setSubmittedCaseId(caseId);
  };

  return (
    <div
      className="fixed inset-0 z-[125] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Submit copyright takedown claim"
    >
      <div
        className="w-full max-w-2xl bg-[#212121] border border-[#303030] rounded-[20px] shadow-2xl overflow-hidden text-[#f1f1f1]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#303030] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4.5 h-4.5 text-[#3ea6ff]" />
            <h2 className="text-base font-semibold text-white">
              Copyright Takedown Claim (DMCA-style)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#303030] flex items-center justify-center text-[#aaaaaa] hover:text-white cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {submittedCaseId ? (
          <div className="p-7 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#2ba640]/15 text-[#2ba640] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-white">Copyright notice logged</h3>
              <p className="text-xs text-[#aaaaaa]">
                Case ID:{' '}
                <span className="font-mono text-[#3ea6ff] font-semibold">{submittedCaseId}</span>
              </p>
              <p className="text-xs text-[#aaaaaa] max-w-md mx-auto leading-relaxed">
                This notice is now in the Admin Copyright & DMCA queue for completeness check and
                expeditious takedown review. Immutable audit timestamps have been recorded.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
            <div className="p-3 rounded-xl bg-[#181818] border border-[#2d2d2d] text-[#cccccc] flex items-start gap-2.5 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#3ea6ff] shrink-0 mt-0.5" />
              <span>
                External YouTube-link videos are not downloaded or rehosted on WeTube servers.
                Valid notices disable playback and remove the listing from WeTube.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-white">Full legal name *</label>
                <input
                  type="text"
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-white">Rights holder / Organization</label>
                <input
                  type="text"
                  value={claimantOrg}
                  onChange={(e) => setClaimantOrg(e.target.value)}
                  placeholder="Optional company or label"
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-white">Email address *</label>
                <input
                  type="email"
                  value={claimantEmail}
                  onChange={(e) => setClaimantEmail(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-white">Relationship</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value as 'owner' | 'authorized_agent')}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                >
                  <option value="owner" className="bg-[#212121]">Copyright owner</option>
                  <option value="authorized_agent" className="bg-[#212121]">Authorized legal agent</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-white">Physical mailing address *</label>
              <input
                type="text"
                value={claimantAddress}
                onChange={(e) => setClaimantAddress(e.target.value)}
                placeholder="Street, City, State/Province, Postal Code, Country"
                className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-white outline-none"
              />
            </div>

            <div className="pt-2 border-t border-[#303030] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 sm:col-span-2">
                <label className="font-semibold text-white">Target WeTube content title *</label>
                <input
                  type="text"
                  value={targetTitle}
                  onChange={(e) => setTargetTitle(e.target.value)}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-white">Source type</label>
                <select
                  value={targetSource}
                  onChange={(e) => setTargetSource(e.target.value as 'native' | 'external')}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                >
                  <option value="native" className="bg-[#212121]">Native WeTube Upload</option>
                  <option value="external" className="bg-[#212121]">External Reference</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-white">Timestamp range (optional)</label>
                <input
                  type="text"
                  value={timestampRange}
                  onChange={(e) => setTimestampRange(e.target.value)}
                  placeholder="e.g. 01:10 – 03:45"
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                />
              </div>
              {targetSource === 'external' && (
                <div className="space-y-1 sm:col-span-2">
                  <label className="font-semibold text-white">External Reference URL or Video ID</label>
                  <input
                    type="text"
                    value={youtubeInput}
                    onChange={(e) => setYoutubeInput(e.target.value)}
                    placeholder="Video ID or reference URL"
                    className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                  />
                </div>
              )}
              <div className="space-y-1 sm:col-span-2">
                <label className="font-semibold text-white">
                  Description of copyrighted original work *
                </label>
                <textarea
                  rows={2}
                  value={originalWorkDescription}
                  onChange={(e) => setOriginalWorkDescription(e.target.value)}
                  placeholder="Describe the original work and where it is authorized..."
                  className="w-full p-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none resize-none"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="font-semibold text-white">Proof of ownership URL (optional)</label>
                <input
                  type="url"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] text-white outline-none"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#303030] space-y-2.5">
              <div className="font-semibold text-white">Sworn declarations *</div>
              <label className="flex items-start gap-2.5 cursor-pointer text-[#cccccc]">
                <input
                  type="checkbox"
                  checked={swearGoodFaith}
                  onChange={(e) => setSwearGoodFaith(e.target.checked)}
                  className="mt-0.5 accent-[#3ea6ff]"
                />
                <span>
                  I have a good-faith belief that the disputed use is not authorized by the
                  copyright owner, its agent, or the law.
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer text-[#cccccc]">
                <input
                  type="checkbox"
                  checked={swearAccuracy}
                  onChange={(e) => setSwearAccuracy(e.target.checked)}
                  className="mt-0.5 accent-[#3ea6ff]"
                />
                <span>
                  The information in this notice is accurate under penalty of perjury.
                </span>
              </label>
              <label className="flex items-start gap-2.5 cursor-pointer text-[#cccccc]">
                <input
                  type="checkbox"
                  checked={swearAuthority}
                  onChange={(e) => setSwearAuthority(e.target.checked)}
                  className="mt-0.5 accent-[#3ea6ff]"
                />
                <span>
                  I am the copyright owner or authorized to act on behalf of the owner.
                </span>
              </label>

              <div className="space-y-1 pt-1">
                <label className="font-semibold text-white">
                  Electronic signature (type full legal name) *
                </label>
                <input
                  type="text"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="e.g. Elena Vance"
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#121212] border border-[#303030] focus:border-[#3ea6ff] text-white font-serif italic outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-[#e1002d]/15 border border-[#e1002d]/40 text-[#ff8a8a] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#303030]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[#272727] hover:bg-[#383838] font-medium text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-white hover:bg-[#e5e5e5] text-[#0f0f0f] font-bold cursor-pointer"
              >
                Submit DMCA notice
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
