import { ViewTransition } from "react";

/**
 * Page transitions. The template remounts on every navigation, so the old page
 * fades out and the new one rises in (CSS in globals.css). Browsers without the
 * View Transitions API simply switch pages instantly.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
