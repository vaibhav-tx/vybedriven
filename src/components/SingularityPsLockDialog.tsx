import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock, Users, Sparkles } from "lucide-react";

interface SingularityPsLockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isRegistered: boolean;
  squadMemberCount: number;
  teamCode?: string | undefined;
  onAction?: (() => void) | undefined;
  actionLabel?: string | undefined;
}

/**
 * Explains why Singularity 2.0 PPT Template, Problem Statement & Entry Pass require 2+ squad members.
 */
export function SingularityPsLockDialog({
  open,
  onOpenChange,
  isRegistered,
  squadMemberCount,
  teamCode,
  onAction,
  actionLabel,
}: SingularityPsLockDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] max-w-md rounded-2xl border border-amber-500/40 bg-card text-foreground p-5 sm:p-6">
        <DialogHeader className="text-left space-y-2">
          <div className="inline-flex size-11 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-500/15 text-amber-400">
            <Lock className="size-5" />
          </div>
          <DialogTitle className="text-lg font-black text-foreground">
            PPT Template &amp; Problem Statement Locked
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {isRegistered ? (
              <>
                Your squad currently has <strong className="text-foreground">{squadMemberCount}/4 member{squadMemberCount === 1 ? "" : "s"}</strong>.{" "}
                For Singularity 2.0, the <strong className="text-amber-300">Official PPT Template</strong>, <strong className="text-amber-300">Problem Statement</strong>, and <strong className="text-amber-300">Entry Pass</strong> unlock automatically once <strong className="text-foreground">at least 2 members</strong> join your team.
              </>
            ) : (
              <>
                For Singularity 2.0, the <strong className="text-amber-300">Official PPT Template</strong> and <strong className="text-amber-300">Problem Statement</strong> are exclusively available to registered squads with <strong className="text-foreground">at least 2 members</strong>. Register your team and have a teammate join to unlock both!
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {isRegistered && teamCode && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-center justify-between gap-2">
            <span>Share Team Code:</span>
            <span className="font-mono font-black text-amber-300 text-sm tracking-wider">{teamCode}</span>
          </div>
        )}

        <div className="rounded-xl border border-border/80 bg-surface p-3 text-[11px] text-muted-foreground flex items-start gap-2">
          <Sparkles className="size-4 text-neon shrink-0 mt-0.5" />
          <span>
            Share your team code with at least 1 teammate. The moment teammate #2 joins, your PPT Template, Problem Statement, Submission Portal, and Entry Pass unlock immediately.
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          {onAction && (
            <Button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onAction();
              }}
              className="flex-1 rounded-xl bg-amber-500 text-black font-black text-xs h-10 hover:bg-amber-400 flex items-center justify-center gap-1.5"
            >
              <Users className="size-3.5 shrink-0" />
              <span>{actionLabel || (isRegistered ? "Invite Teammate" : "Register / Join Squad")}</span>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-border text-xs h-10 font-bold"
          >
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
