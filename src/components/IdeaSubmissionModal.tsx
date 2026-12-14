import { useState, useEffect, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  FileText,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon,
  Video,
  Users,
} from "lucide-react";
import {
  saveIdeaSubmission,
  type EventRegistration,
} from "@/data/events-store";
import { useAuth } from "@/lib/auth";
import { formatExternalUrl, isInvalidPptLink } from "@/lib/utils";
import { toast } from "sonner";

interface IdeaSubmissionModalProps {
  registration: EventRegistration | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted?: () => void;
}

export const QUASAR_PPT_TEMPLATE_PS1_4 = "https://docs.google.com/presentation/d/1X3Z5uzfAHhiQfyw-xAf06AQpkuWxlw48rU8ZQblrRJ4/edit";
export const QUASAR_PPT_TEMPLATE_PS5 = "https://docs.google.com/presentation/d/1mEGGuG2a7uxFXNWNwKJSyWJCtebbO7cRl9S02d7SiMk/edit";
export const SINGULARITY_PPT_DRIVE_URL = "https://drive.google.com/drive/folders/1R7LjMlOyICP8C71MTsSixC_kwB3SA_aV?usp=sharing";

export const QUASAR_PROBLEM_STATEMENTS = [
  "WASTE MANAGEMENT – AI-Powered IoT-Enabled Smart Dustbin & Decentralized Organic Waste-to-Compost Platform",
  "VIBRATION ENERGY HARVESTING – Vibration-Powered Supply for Low-Energy Truck Electronics",
  "DESIGN & BRANDING – Unified Campus Brand Identity & Wayfinding System – Redesigning VPPCOE&VA",
];

export const SINGULARITY_TRACKS = [
  "AI-Enabled Hardware",
  "Health & Emergency Services",
  "FinTech (Financial Intelligence)",
  "Environmental Technologies & Innovation",
];

export function IdeaSubmissionModal({
  registration,
  open,
  onOpenChange,
  onSubmitted,
}: IdeaSubmissionModalProps) {
  const { user } = useAuth();

  const isGoa = registration
    ? registration.opportunitySlug === "goa-buildathon-2027" ||
      Boolean(registration.eventName?.toLowerCase().includes("goa"))
    : false;
  const isQuasar = registration
    ? registration.opportunitySlug === "quasar-5-international-hackathon-2027" ||
      Boolean(registration.eventName?.toLowerCase().includes("quasar"))
    : false;
  const isSingularity = registration
    ? registration.opportunitySlug === "singularity-2-kccemsr-2027" ||
      Boolean(registration.eventName?.toLowerCase().includes("singularity"))
    : false;
  const hasTrackSelect = isQuasar || isSingularity;

  const [track, setTrack] = useState(isGoa ? "Open Innovation" : hasTrackSelect ? (registration?.submission?.track || "") : "Open Innovation");
  const [summary, setSummary] = useState("");
  const [pptUrl, setPptUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isPublicConfirmed, setIsPublicConfirmed] = useState(false);

  // Load existing submission data when opened
  useEffect(() => {
    if (!open || !registration) return;

    if (registration.submission && registration.submission.pptUrl) {
      setTrack(isGoa ? "Open Innovation" : (registration.submission.track || (hasTrackSelect ? "" : "Open Innovation")));
      setSummary(registration.submission.summary || "");
      setPptUrl(registration.submission.pptUrl || "");
      setDemoUrl(registration.submission.demoUrl || "");
    } else {
      setTrack(isGoa ? "Open Innovation" : "");
      setSummary("");
      setPptUrl("");
      setDemoUrl("");
    }
  }, [open, registration?.id, registration?.submission, isGoa, hasTrackSelect]);

  if (!registration) return null;

  const totalMembers = 1 + (registration.teammates?.length || 0);
  const isMinMembersMet = totalMembers >= 2;
  const isSubmitted = Boolean(registration.submission?.pptUrl);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!isMinMembersMet) {
      toast.error("At least 2 team members are required to submit Round 1!");
      return;
    }

    if (hasTrackSelect && !track) {
      toast.error(isSingularity ? "Please select your chosen Track from the dropdown." : "Please select your chosen Problem Statement from the dropdown.");
      return;
    }
    const trimmedPpt = pptUrl.trim();
    if (!trimmedPpt) {
      toast.error("Please provide your presentation (PPT) link.");
      return;
    }
    if (isInvalidPptLink(trimmedPpt)) {
      toast.error("Invalid Link: You have entered your team join code/link instead of your presentation deck. Please enter your Google Drive or Slides presentation link.");
      return;
    }

    // Step 2: Open the verification confirmation dialog
    setIsPublicConfirmed(false);
    setShowConfirmModal(true);
  };

  const handleFinalSubmit = async () => {
    if (!isPublicConfirmed) {
      toast.error("Please confirm that your presentation link is PUBLIC before submitting.");
      return;
    }

    const trimmedPpt = pptUrl.trim();
    const finalPptUrl = formatExternalUrl(trimmedPpt);
    const teamTitle = registration.teamName || "Squad Submission";

    try {
      setSaving(true);
      const submitterName = user?.user_metadata?.full_name || user?.email || registration.fullName;

      await saveIdeaSubmission(
        registration.id,
        {
          projectTitle: teamTitle,
          track: isGoa ? "Open Innovation" : (track || "General Track"),
          summary: summary.trim() || "Round 1 Submission",
          pptUrl: finalPptUrl,
          demoUrl: demoUrl.trim() ? formatExternalUrl(demoUrl.trim()) : undefined,
          submittedBy: submitterName,
        }
      );

      toast.success("🎉 Idea Submission saved & synced for your squad!");
      setShowConfirmModal(false);
      onSubmitted?.();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save submission to database. Please check internet and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto bg-card border-border p-4 sm:p-6 space-y-4">
        <DialogHeader className="space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neon/50 bg-neon/15 px-3 py-1 text-[11px] font-bold text-neon uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-neon animate-pulse" />
              {isSingularity ? "Round 2 Live · Idea PPT Submission" : "Round 1 Live · Online PPT Round"}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              {isSingularity ? "Deadline: Dec 20, 2026" : "Deadline: Dec 25, 2026"}
            </span>
          </div>

          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Idea Submission — {registration.eventName || registration.opportunityTitle || "Quasar 5.0"}
          </DialogTitle>

          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Submit your team's proposed solution deck through Vybe Driven. Once submitted, your submission is final.
          </DialogDescription>
        </DialogHeader>

        {/* Team Context Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3 text-xs">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-neon shrink-0" />
            <span className="text-muted-foreground">Team:</span>
            <span className="font-extrabold text-foreground truncate max-w-[180px] sm:max-w-xs">
              {registration.teamName || "Your Squad"}
            </span>
            <span className="rounded-md bg-neon/15 px-2 py-0.5 text-[10px] font-bold text-neon font-mono shrink-0">
              Code: {registration.teamCode || registration.id}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`size-2 rounded-full ${
                isMinMembersMet ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
              }`}
            />
            <span className="font-bold text-foreground">
              {totalMembers}/4 Members
            </span>
            {!isMinMembersMet && (
              <span className="text-[11px] font-bold text-amber-400">
                (Need 2+ to submit)
              </span>
            )}
          </div>
        </div>

        {/* Min 2 Members Warning if locked */}
        {!isMinMembersMet && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-300">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertCircle className="size-4 text-amber-400 shrink-0" />
              <span>Round 1 Locked — Minimum 2 Members Required</span>
            </div>
            <p className="mt-1 leading-relaxed text-amber-200/90">
              Your squad currently has {totalMembers} member. Share your team code (<strong>{registration.teamCode || registration.id}</strong>) with your teammates to join. Once at least 2 members have joined, Round 1 PPT submission unlocks automatically!
            </p>
          </div>
        )}

        {/* 1. Final Submitted View (Shown when submission is complete) */}
        {isSubmitted ? (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-br from-emerald-950/40 via-[#06150b] to-black p-4 sm:p-5 shadow-glow-soft space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-500/30 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-extrabold text-foreground">
                      Round 1 Entry Submitted (Final)
                    </h4>
                    <p className="text-[11px] text-muted-foreground">
                      Submitted by <span className="text-emerald-400 font-semibold">{registration.submission?.submittedBy || "Team"}</span>
                    </p>
                  </div>
                </div>

                {registration.submission?.submittedAt && (
                  <span className="text-[11px] font-mono text-muted-foreground self-start sm:self-auto bg-black/60 px-2.5 py-1 rounded-lg border border-border">
                    {new Date(registration.submission.submittedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                )}
              </div>

              {/* Submitted Details Display */}
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                    Team Name:
                  </span>
                  <p className="text-sm font-bold text-foreground">
                    {registration.teamName || registration.submission?.projectTitle || "Your Squad"}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                    Chosen Problem Statement:
                  </span>
                  <div className="rounded-xl border border-neon/30 bg-black/70 p-3 text-neon font-semibold text-xs leading-snug">
                    {registration.submission?.track || track || "General Track"}
                  </div>
                </div>

                {registration.submission?.summary && registration.submission.summary !== "Round 1 Submission" && (
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                      Remarks / Comments:
                    </span>
                    <p className="rounded-xl border border-border bg-surface/80 p-3 text-foreground leading-relaxed">
                      {registration.submission.summary}
                    </p>
                  </div>
                )}

                {/* Submitted Links */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {registration.submission?.pptUrl && (
                    <a
                      href={formatExternalUrl(registration.submission.pptUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl bg-neon px-4 py-2.5 text-xs font-black text-black shadow-glow hover:brightness-105 transition"
                    >
                      <FileText className="size-4 shrink-0" />
                      <span>Open Submitted Presentation 📊 ↗</span>
                    </a>
                  )}

                  {registration.submission?.demoUrl ? (
                    <a
                      href={formatExternalUrl(registration.submission.demoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-bold text-foreground hover:border-neon hover:text-neon transition"
                    >
                      <ExternalLink className="size-4 shrink-0" />
                      <span>Open Demo Video ↗</span>
                    </a>
                  ) : (
                    <div className="flex items-center justify-center rounded-xl border border-border/50 bg-surface/30 px-3.5 py-2.5 text-xs text-muted-foreground">
                      No video link attached
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl border-border text-xs px-6"
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          /* 2. Clean Submission Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Field 1: Team Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Team Name
              </label>
              <div className="w-full rounded-xl border border-border bg-surface/60 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-foreground">
                {registration.teamName || "Your Squad"}
              </div>
            </div>

            {/* Field 2: Problem Statement / Track Selection */}
            {hasTrackSelect ? (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                  <span>{isSingularity ? "Select Your Track" : "Select Your Problem Statement"} <span className="text-neon">*</span></span>
                  <span className="text-[10px] text-muted-foreground">Required</span>
                </label>
                <select
                  required
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  disabled={!isMinMembersMet}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50"
                >
                  <option value="" disabled>
                    {isSingularity ? "-- Select Your Track --" : "-- Select Your Problem Statement --"}
                  </option>
                  {(isSingularity ? SINGULARITY_TRACKS : QUASAR_PROBLEM_STATEMENTS).map((ps, idx) => (
                    <option key={ps} value={ps}>
                      {idx + 1}. {ps}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                  {isSingularity
                    ? "Select your chosen Singularity 2.0 track. Use Problem Statement 1 and the official PPT template from the Drive folder below."
                    : "Select the Problem Statement your team has chosen. Your PPT and Pitch Video submission must be based on the selected Problem Statement."}
                </p>
                {!isSingularity && (
                  <p className="mt-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-300">
                    Note: Submissions for FinTech and EdTech tracks are now closed.
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Domain / Track <span className="text-neon">*</span>
                </label>
                <input
                  type="text"
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  disabled={!isMinMembersMet}
                  placeholder="e.g. Open Innovation"
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50"
                />
              </div>
            )}

            {/* Field 3: Official PPT Templates Box */}
            {isQuasar && (
              <div className="rounded-2xl border border-neon/40 bg-gradient-to-br from-neon/10 via-surface to-black p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-neon uppercase tracking-wider">
                  <Sparkles className="size-3.5 shrink-0" />
                  <span>PPT Templates (Use Accordingly)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href={QUASAR_PPT_TEMPLATE_PS1_4}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-neon/50 bg-neon/15 px-3 py-2.5 text-xs font-bold text-neon hover:bg-neon hover:text-black transition shadow-glow-soft"
                  >
                    <span className="truncate">Problem Statements 01 - 04</span>
                    <ExternalLink className="size-3.5 shrink-0" />
                  </a>
                  <a
                    href={QUASAR_PPT_TEMPLATE_PS5}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-400 hover:text-black transition shadow-glow-soft"
                  >
                    <span className="truncate">Problem Statement 05 (Design &amp; Branding)</span>
                    <ExternalLink className="size-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            )}

            {isSingularity && (
              <div className="rounded-2xl border border-neon/40 bg-gradient-to-br from-neon/10 via-surface to-black p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-neon uppercase tracking-wider">
                  <Sparkles className="size-3.5 shrink-0" />
                  <span>Problem Statement 1 &amp; Official PPT Template</span>
                </div>
                <a
                  href={SINGULARITY_PPT_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-neon/50 bg-neon/15 px-3.5 py-2.5 text-xs font-bold text-neon hover:bg-neon hover:text-black transition shadow-glow-soft"
                >
                  <span className="truncate">Open Singularity 2.0 PS 1 &amp; Official PPT Template (Drive)</span>
                  <ExternalLink className="size-3.5 shrink-0" />
                </a>
              </div>
            )}

            {/* Field 4: Presentation (PPT) Upload Link */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Upload Presentation (PPT) Link <span className="text-neon">*</span>
              </label>
              <div className="relative">
                <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <input
                  type="url"
                  required
                  value={pptUrl}
                  onChange={(e) => setPptUrl(e.target.value)}
                  disabled={!isMinMembersMet}
                  placeholder="https://drive.google.com/file/d/... or OneDrive link"
                  className="w-full rounded-xl border border-border bg-surface pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50 font-mono text-xs"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5 flex items-start gap-1.5 leading-snug">
                <span className="text-neon font-bold shrink-0">📌 Guidelines:</span>
                <span>File format must be <strong>PDF</strong> or <strong>PPTX</strong> on Google Drive. Ensure link sharing is set to <strong className="text-foreground">&quot;Anyone with the link can view&quot;</strong>.</span>
              </p>
            </div>

            {/* Field 5: Demo Video Link (Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                <span>Demo Video Link <span className="text-[10px] text-muted-foreground lowercase font-normal">(Optional)</span></span>
              </label>
              <div className="relative">
                <Video className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  disabled={!isMinMembersMet}
                  placeholder="https://drive.google.com/... or https://youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-border bg-surface pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50 font-mono text-xs"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5 flex items-start gap-1.5 leading-snug">
                <span className="text-neon font-bold shrink-0">📌 Guidelines:</span>
                <span>Video duration must be <strong>1 to 2 minutes max</strong>. Format: <strong>MP4</strong> via Google Drive or YouTube link. Ensure access is set to Public.</span>
              </p>
            </div>

            {/* Field 6: Remarks / Additional Comments (Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                <span>Remarks / Comments <span className="text-[10px] text-muted-foreground lowercase font-normal">(Optional)</span></span>
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                disabled={!isMinMembersMet}
                placeholder="Any optional notes, key highlights, or comments for the evaluation jury..."
                className="w-full rounded-xl border border-border bg-surface p-3 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50 resize-none"
              />
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl border-border text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!isMinMembersMet || saving}
                className="rounded-xl bg-neon text-primary-foreground font-black text-xs sm:text-sm px-6 py-2.5 shadow-glow hover:brightness-105 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Proceed to Submit 🚀"}
              </Button>
            </div>
          </form>
        )}

        {/* Public Link Verification Dialog */}
        <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
          <DialogContent className="max-w-lg bg-card border-border p-5 sm:p-6 space-y-4">
            <DialogHeader className="space-y-1.5 text-left">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/50 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                  <AlertCircle className="size-3.5 text-amber-400 shrink-0" />
                  Critical Check Before Submitting
                </span>
              </div>
              <DialogTitle className="text-lg sm:text-xl font-black text-foreground tracking-tight pt-1">
                Have you uploaded your PPT &amp; Video to Drive and is it PUBLIC?
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                Many teams accidentally upload private or restricted Google Drive links. If judges cannot open your link, your squad cannot be evaluated.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-foreground">
              <div className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">1.</span>
                <p className="leading-snug">
                  <strong>Drive Sharing Access:</strong> In Google Drive, click <em>Share</em> &rarr; change <em>General access</em> from &quot;Restricted&quot; to <strong className="text-amber-300">&quot;Anyone with the link can view&quot;</strong>.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">2.</span>
                <p className="leading-snug">
                  <strong>Test in Incognito Tab:</strong> Copy your link and open it in a <strong>Private / Incognito Window</strong> without signing in. If it asks you to sign in or request access, it is PRIVATE!
                </p>
              </div>
              {(isQuasar || isSingularity) && (
                <div className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold shrink-0">3.</span>
                  <p className="leading-snug">
                    {isSingularity ? (
                      <>
                        <strong>Official Singularity 2.0 Template:</strong> Ensure your PPT presentation adheres strictly to the official Singularity 2.0 template provided in Google Drive.
                      </>
                    ) : (
                      <>
                        <strong>Official Quasar Template:</strong> Ensure your PPT presentation adheres to the corresponding official template (PS 01–04 or PS 05).
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl border-2 border-neon/50 bg-neon/10 cursor-pointer select-none hover:bg-neon/15 transition">
              <input
                type="checkbox"
                required
                checked={isPublicConfirmed}
                onChange={(e) => setIsPublicConfirmed(e.target.checked)}
                className="mt-0.5 size-4 rounded border-neon accent-neon cursor-pointer shrink-0"
              />
              <span className="text-xs font-semibold text-foreground leading-snug">
                Yes, I have verified in an Incognito window that my PPT presentation and video link is set to <span className="text-neon font-bold">PUBLIC (&quot;Anyone with the link can view&quot;)</span> and prepared using the official template.
              </span>
            </label>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border-border text-xs"
              >
                Go Back &amp; Check Link
              </Button>
              <Button
                type="button"
                disabled={!isPublicConfirmed || saving}
                onClick={handleFinalSubmit}
                className="rounded-xl bg-neon text-black font-black text-xs px-5 py-2.5 shadow-glow hover:brightness-105 disabled:opacity-50"
              >
                {saving ? "Submitting..." : "Confirm & Final Submit 🚀"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
