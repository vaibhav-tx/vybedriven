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
  Clock,
  Layers,
  Link as LinkIcon,
  Github,
  Users,
  Trash2,
  Edit3,
} from "lucide-react";
import {
  saveIdeaSubmission,
  deleteIdeaSubmission,
  type EventRegistration,
  type IdeaSubmission,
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

export const QUASAR_PROBLEM_STATEMENTS = [
  "FINTECH – AI-Powered Debt Collections Platform for Banks and NBFCs",
  "WASTE MANAGEMENT – AI-Powered IoT-Enabled Smart Dustbin & Decentralized Organic Waste-to-Compost Platform",
  "EDTECH – Agentic Placement Intelligence Platform",
  "VIBRATION ENERGY HARVESTING – Vibration-Powered Supply for Low-Energy Truck Electronics",
  "DESIGN & BRANDING – Unified Campus Brand Identity & Wayfinding System – Redesigning VPPCOE&VA",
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
  const isSubmissionsOpen = true; // Round 1 Submissions are now officially open

  const [projectTitle, setProjectTitle] = useState("");
  const [track, setTrack] = useState(isGoa ? "Open Innovation" : isQuasar ? (registration?.submission?.track || "") : "Open Innovation");
  const [summary, setSummary] = useState("");
  const [pptUrl, setPptUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isPublicConfirmed, setIsPublicConfirmed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Load existing submission data when opened
  useEffect(() => {
    if (!open || !registration) return;

    if (registration.submission && registration.submission.pptUrl) {
      setProjectTitle(registration.submission.projectTitle || "");
      setTrack(isGoa ? "Open Innovation" : (registration.submission.track || (isQuasar ? "" : "Open Innovation")));
      setSummary(registration.submission.summary || "");
      setPptUrl(registration.submission.pptUrl || "");
      setDemoUrl(registration.submission.demoUrl || "");
      setIsEditing(false); // View submitted details
    } else {
      setProjectTitle(registration.projectIdea || "");
      setTrack(isGoa ? "Open Innovation" : "");
      setSummary("");
      setPptUrl("");
      setDemoUrl("");
      setIsEditing(true); // Open form to submit
    }
    setShowDeleteConfirm(false);
  }, [open, registration?.id, registration?.submission, isGoa, isQuasar]);

  if (!registration) return null;

  const totalMembers = 1 + (registration.teammates?.length || 0);
  const isMinMembersMet = totalMembers >= 2;
  const isSubmitted = Boolean(registration.submission?.pptUrl);

  const handleDeleteSubmission = () => {
    if (!registration) return;
    try {
      setDeleting(true);
      deleteIdeaSubmission(registration.id);
      registration.submission = undefined;
      setProjectTitle("");
      setTrack(isGoa ? "Open Innovation" : "");
      setSummary("");
      setPptUrl("");
      setDemoUrl("");
      setIsEditing(true);
      setShowDeleteConfirm(false);
      toast.success("Round 1 submission deleted. You can now submit fresh from scratch.");
      onSubmitted?.();
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete submission.");
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!isMinMembersMet) {
      toast.error("At least 2 team members are required to submit Round 1!");
      return;
    }

    const trimmedTitle = projectTitle.trim();
    const trimmedSummary = summary.trim();
    const trimmedPpt = pptUrl.trim();

    if (!trimmedTitle) {
      toast.error("Please enter your Project / Idea Title.");
      return;
    }
    if (isQuasar && !track) {
      toast.error("Please select your chosen Problem Statement from the dropdown.");
      return;
    }
    if (!trimmedSummary) {
      toast.error("Please enter your solution summary.");
      return;
    }
    if (!trimmedPpt) {
      toast.error("Please provide your Google Drive, Canva, or Slides presentation link.");
      return;
    }
    if (isInvalidPptLink(trimmedPpt)) {
      toast.error("Invalid Link: You have entered your team join code/link instead of your presentation deck. Please enter your Google Drive, Canva, or Google Slides presentation link.");
      return;
    }

    // Step 2: Open the verification confirmation dialog
    setIsPublicConfirmed(false);
    setShowConfirmModal(true);
  };

  const handleFinalSubmit = () => {
    if (!isPublicConfirmed) {
      toast.error("Please confirm that your presentation link is PUBLIC before submitting.");
      return;
    }

    const trimmedTitle = projectTitle.trim();
    const trimmedSummary = summary.trim();
    const trimmedPpt = pptUrl.trim();
    const finalPptUrl = formatExternalUrl(trimmedPpt);

    try {
      setSaving(true);
      const submitterName = user?.user_metadata?.full_name || user?.email || registration.fullName;

      saveIdeaSubmission(
        registration.id,
        {
          projectTitle: trimmedTitle,
          track: isGoa ? "Open Innovation" : (track || "General Track"),
          summary: trimmedSummary,
          pptUrl: finalPptUrl,
          demoUrl: demoUrl.trim() ? formatExternalUrl(demoUrl.trim()) : undefined,
          submittedBy: submitterName,
        }
      );

      toast.success(
        isSubmitted
          ? "Round 1 submission updated successfully!"
          : "🎉 Round 1 Idea Submission submitted successfully for your squad!"
      );
      setShowConfirmModal(false);
      setIsEditing(false);
      onSubmitted?.();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save submission. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto bg-card border-border p-5 sm:p-7">
        <DialogHeader className="space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neon/50 bg-neon/15 px-3 py-1 text-[11px] font-bold text-neon uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-neon animate-pulse" />
              Round Live · PPT Round (Via Vybe Driven)
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              Deadline: {registration.eventName?.includes("Quasar") ? "Dec 25, 2026" : "Dec 31, 2026"}
            </span>
          </div>

          <DialogTitle className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Idea Submission — {registration.eventName || registration.opportunityTitle || (isQuasar ? "Quasar 5.0" : "Round 1")}
          </DialogTitle>

          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Submit your team's proposed solution deck through Vybe Driven. Both team leader and verified teammates can submit or update this entry before the deadline.
          </DialogDescription>
        </DialogHeader>

        {/* Team Context Banner */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3 text-xs">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-neon" />
            <span className="text-muted-foreground">Team:</span>
            <span className="font-extrabold text-foreground">
              {registration.teamName || "Your Squad"}
            </span>
            <span className="rounded-md bg-neon/15 px-2 py-0.5 text-[10px] font-bold text-neon font-mono">
              Code: {registration.teamCode || registration.id}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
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
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-300">
            <div className="flex items-center gap-2 font-bold text-sm">
              <AlertCircle className="size-4 text-amber-400" />
              <span>Round 1 Locked — Minimum 2 Members Required</span>
            </div>
            <p className="mt-1 leading-relaxed text-amber-200/90">
              Your squad currently has {totalMembers} member. Share your team code (<strong>{registration.teamCode || registration.id}</strong>) with your teammates to join. Once at least 2 members have joined, Round 1 PPT submission unlocks automatically!
            </p>
          </div>
        )}

        {/* Quasar Official Template & Live Status Banner */}
        {isQuasar && (
          <div className="rounded-xl border border-neon/40 bg-neon/10 p-3.5 text-xs text-foreground flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-neon shrink-0" />
              <span>
                <strong className="text-neon">Round 1 Submissions Live:</strong> Select your problem statement and submit your slide deck below.
              </span>
            </div>
            <a
              href="https://docs.google.com/presentation/d/1X3Z5uzfAHhiQfyw-xAf06AQpkuWxlw48rU8ZQblrRJ4/edit?slide=id.h1f2b58c52b4784ea_3_75#slide=id.h1f2b58c52b4784ea_3_75"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-neon px-3 py-1.5 text-[11px] font-black text-black hover:brightness-105 transition"
            >
              Open Official PPT Template 📊 <ExternalLink className="size-3" />
            </a>
          </div>
        )}

        {/* 1. Submitted Entry Summary View (Shown by default when submission exists) */}
        {isSubmitted && !isEditing ? (
          <div className="mt-3 space-y-4">
            <div className="rounded-2xl border-2 border-emerald-500/50 bg-gradient-to-br from-emerald-950/40 via-[#06150b] to-black p-4 sm:p-5 shadow-glow-soft space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-500/30 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <CheckCircle2 className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-extrabold text-foreground">
                      Round 1 Entry Submitted &amp; Verified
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

              {/* Submitted Content Display */}
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                    Project / Idea Title:
                  </span>
                  <p className="text-sm sm:text-base font-bold text-foreground">
                    {registration.submission?.projectTitle || projectTitle || "Untitled Project"}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                    Chosen Problem Statement / Track:
                  </span>
                  <div className="rounded-xl border border-neon/30 bg-black/70 p-3 text-neon font-semibold text-xs leading-snug">
                    {registration.submission?.track || track || "General Track"}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-0.5">
                    Solution Summary:
                  </span>
                  <p className="rounded-xl border border-border bg-surface/80 p-3 text-foreground leading-relaxed">
                    {registration.submission?.summary || summary || "No summary provided."}
                  </p>
                </div>

                {/* Presentation Deck & Demo Links */}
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
                      <span>Open Demo Video / Repo ↗</span>
                    </a>
                  ) : (
                    <div className="flex items-center justify-center rounded-xl border border-border/50 bg-surface/30 px-3.5 py-2.5 text-xs text-muted-foreground">
                      No video link provided
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Delete Confirmation Box */}
            {showDeleteConfirm && (
              <div className="rounded-xl border-2 border-red-500/50 bg-red-950/40 p-4 space-y-3 text-xs">
                <div className="flex items-center gap-2 font-bold text-red-200">
                  <AlertCircle className="size-4 text-red-400 shrink-0" />
                  <span>Delete Round 1 Submission?</span>
                </div>
                <p className="text-red-200/90 leading-relaxed">
                  Are you sure you want to delete this submission? All submitted details and presentation link will be removed. Your squad will have to submit fresh from the beginning before the deadline.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="rounded-xl text-xs text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    disabled={deleting}
                    onClick={handleDeleteSubmission}
                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4"
                  >
                    {deleting ? "Deleting..." : "Yes, Delete & Start Fresh"}
                  </Button>
                </div>
              </div>
            )}

            {/* Actions for Submitted View */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="rounded-xl border-border text-xs"
              >
                Close
              </Button>

              <div className="flex items-center gap-2">
                {!showDeleteConfirm && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="rounded-xl border-red-500/40 text-red-400 hover:bg-red-500/15 hover:text-red-300 text-xs"
                  >
                    <Trash2 className="size-3.5 mr-1" />
                    Delete Submission
                  </Button>
                )}

                <Button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded-xl bg-neon text-black font-extrabold text-xs px-4 shadow-glow hover:brightness-105"
                >
                  <Edit3 className="size-3.5 mr-1" />
                  Edit Submission
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* 2. Submission Form (Shown when not yet submitted OR when editing) */
          <form onSubmit={handleSubmit} className="mt-3 space-y-4">
            {isSubmitted && isEditing && (
              <div className="rounded-xl border border-neon/40 bg-neon/10 p-3 flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Edit3 className="size-3.5 text-neon shrink-0" />
                  Editing your submitted entry. Make changes below and click proceed to update.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditing(false)}
                  className="h-7 text-xs text-muted-foreground hover:text-foreground shrink-0"
                >
                  Cancel Edit
                </Button>
              </div>
            )}
          {/* 1. Project Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Project / Idea Title <span className="text-neon">*</span>
            </label>
            <input
              type="text"
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              disabled={!isMinMembersMet}
              placeholder="e.g. MedBot AI, SolarGrid Autonomous Balancer"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50"
            />
          </div>

          {/* 2. Track / Category */}
          {isGoa ? (
            <div className="rounded-xl border border-neon/40 bg-neon/10 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neon">
                  Domain / Track
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-neon/50 bg-neon/20 px-2.5 py-0.5 text-[10px] font-bold text-neon uppercase">
                  <span className="size-1.5 rounded-full bg-neon animate-pulse" />
                  Open Innovation Live Now
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-neon shrink-0" />
                <span className="text-sm font-black text-foreground">
                  Track 01 — Open Innovation (Primary Track)
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Build anything you believe in. No constraints, no prescribed problem. Pick your domain (AI, Web, Hardware, Mobile, Climate, Fintech, Games, etc.), assemble your squad of 2–4 builders, and ship something the world hasn't seen yet. Your imagination is the only brief.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-neon shrink-0" />
                  <span>Any domain (AI, Web, Hardware, Games...)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-neon shrink-0" />
                  <span>Teams of 2–4 builders</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-neon shrink-0" />
                  <span>36 non-stop hours in Goa</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-neon shrink-0" />
                  <span>Judged on impact, execution & craft</span>
                </div>
              </div>
            </div>
          ) : isQuasar ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center justify-between">
                <span>Select Your Problem Statement <span className="text-neon">*</span></span>
                <span className="text-[10px] text-muted-foreground">Required</span>
              </label>
              <select
                required
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                disabled={!isMinMembersMet}
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50"
              >
                <option value="" disabled>-- Select Your Problem Statement --</option>
                {QUASAR_PROBLEM_STATEMENTS.map((ps, idx) => (
                  <option key={ps} value={ps}>
                    {idx + 1}. {ps}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                Select the Problem Statement your team has chosen. Your PPT and Pitch Video submission must be based on the selected Problem Statement.
              </p>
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
                placeholder="e.g. Open Innovation, FinTech, HealthTech..."
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50"
              />
            </div>
          )}

          {/* 3. 1-Sentence Summary */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              One-Sentence Solution Summary <span className="text-neon">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              disabled={!isMinMembersMet}
              placeholder="Describe in 1-2 lines what problem your idea solves and how it works..."
              className="w-full rounded-xl border border-border bg-surface p-3 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50 resize-none"
            />
          </div>

          {/* 4. PPT Presentation Link */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {isQuasar
                  ? "Upload your PowerPoint presentation (PPT) related to your chosen problem statement."
                  : "Presentation / PPT Link (Google Drive / Canva / Slides)"}{" "}
                <span className="text-neon">*</span>
              </label>
            </div>

            {/* Official Quasar Template Mandatory Notice */}
            {isQuasar && (
              <div className="mb-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <AlertCircle className="size-3.5 text-amber-400 shrink-0" />
                    Mandatory Quasar 5.0 Presentation Format:
                  </span>
                  <a
                    href="https://docs.google.com/presentation/d/1X3Z5uzfAHhiQfyw-xAf06AQpkuWxlw48rU8ZQblrRJ4/edit?slide=id.h1f2b58c52b4784ea_3_75#slide=id.h1f2b58c52b4784ea_3_75"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-black text-black bg-neon px-2.5 py-1 rounded-lg hover:brightness-105 transition shrink-0"
                  >
                    Open Quasar PPT Template 📊 ↗
                  </a>
                </div>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">
                  The presentation must strictly adhere to the format of the official sample presentation provided earlier with the given specific problem statement. Submissions not following this official template format will not be considered by the judges.
                </p>
              </div>
            )}

            <div className="relative">
              <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="url"
                required
                value={pptUrl}
                onChange={(e) => setPptUrl(e.target.value)}
                disabled={!isMinMembersMet}
                placeholder="https://drive.google.com/file/d/... or https://canva.com/..."
                className="w-full rounded-xl border border-border bg-surface pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50 font-mono text-xs"
              />
            </div>
            <div className="mt-2 rounded-xl border border-border bg-surface/80 p-2.5 text-[11px] text-muted-foreground leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="text-neon font-bold shrink-0">📌 Note:</span>
                <span>
                  Upload your slide deck to <strong>Google Drive</strong>, <strong>Canva</strong>, or <strong>Microsoft OneDrive</strong> and paste the share link here. Ensure file sharing is set to <strong className="text-foreground">&quot;Anyone with the link can view&quot;</strong> so judges can review your deck.
                </span>
              </div>
            </div>
          </div>

          {/* Official PPT Checklist Box */}
          <div className="rounded-xl border border-neon/30 bg-neon/5 p-3.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-neon flex items-center gap-1">
              <Sparkles className="size-3" /> Official Slide Deck Checklist
            </span>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="text-neon font-bold">✓</span> Problem statement
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-neon font-bold">✓</span> Proposed solution
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-neon font-bold">✓</span> Innovation & uniqueness
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-neon font-bold">✓</span> Target users & impact
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-neon font-bold">✓</span> Proposed tech stack
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-neon font-bold">✓</span> Implementation plan
              </div>
            </div>
          </div>

          {/* 5. Optional Prototype / GitHub Link */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
              Prototype / GitHub / Demo Video Link <span className="text-[10px] lowercase text-muted-foreground">(Optional)</span>
            </label>
            <div className="relative">
              <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                disabled={!isMinMembersMet}
                placeholder="https://github.com/... or https://youtube.com/watch?v=..."
                className="w-full rounded-xl border border-border bg-surface pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-foreground outline-none focus:border-neon focus:ring-1 focus:ring-neon transition disabled:opacity-50 font-mono text-xs"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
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
              {saving
                ? "Saving..."
                : isSubmitted
                ? "Proceed to Update ✓"
                : "Proceed to Submit 🚀"}
            </Button>
          </div>
        </form>
      )}

        {/* Public Link & Template Verification Dialog */}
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
              {isQuasar && (
                <div className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold shrink-0">3.</span>
                  <p className="leading-snug">
                    <strong>Official Quasar Template Format:</strong> Ensure your PPT presentation adheres strictly to the official Quasar 5.0 slide deck template.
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
                Yes, I have verified in an Incognito window that my PPT presentation and video link is set to <span className="text-neon font-bold">PUBLIC (&quot;Anyone with the link can view&quot;)</span> and created using the official template.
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
                {saving ? "Submitting..." : isSubmitted ? "Confirm & Update ✓" : "Confirm & Final Submit 🚀"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

