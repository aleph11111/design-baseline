"use client";
export { AppShell, type AppShellProps } from "./AppShell";
export { AppSidebar, type NavItem, type NavGroup, type AppSidebarProps } from "./Sidebar";
export { AppHeader, type AppHeaderProps, type AppHeaderUser } from "./Header";
export { PageHeader, type PageHeaderProps } from "./PageHeader";
export { PageFrame, type PageFrameProps, type PageShellFrameProps } from "./PageFrame";
export type { PageLead, RecordLead } from "./LeadPanel";
export {
  MAX_SECONDARY_ACTIONS,
  type HeaderAction,
  type HeaderActionItem,
  type HeaderActions,
} from "./HeaderActions";
export { ToolbarBandContext, useInToolbarBand } from "../ui/toolbar-band";
export {
  NestedPageHeading,
  NESTED_HEADING_CLASS,
  type NestedPageHeadingProps,
} from "./NestedPageHeading";
export { SectionHeading, type SectionHeadingProps } from "./SectionHeading";
export { SectionCard, type SectionCardProps } from "./SectionCard";
export { StatTile, type StatTileProps } from "./StatTile";
export { StatTileRow, type StatTileRowProps } from "./StatTileRow";
export {
  ProgressTracker,
  type ProgressStep,
  type ProgressTrackerProps,
} from "./ProgressTracker";
export { ProgressPath, type ProgressPathProps, type ProgressPathStep } from "./ProgressPath";
export {
  MetricList,
  MetricRow,
  type MetricListProps,
  type MetricRowProps,
} from "./MetricList";
export { AuthCard, type AuthCardProps, type AuthCardPurpose } from "./AuthCard";
export {
  SectionNavShell,
  type SectionNavGroup,
  type SectionNavShellProps,
} from "./SectionNav";
export { BottomNav, type BottomNavItem } from "./BottomNav";
export { PhoneShell, type PhoneShellProps } from "./PhoneShell";
export {
  PhoneFrame,
  type PhoneFrameProps,
  type PhoneFrameActions,
  type PhoneHeaderLine,
  type PhoneAction,
} from "./PhoneFrame";
export { isNavPathActive } from "./navMatch";
export { ThemeToggle, type ThemeToggleProps, type ThemeToggleLabels } from "./ThemeToggle";
export { SurfaceHeaderBar, type SurfaceHeaderBarProps } from "./SurfaceHeaderBar";
export {
  FeedbackButton,
  type FeedbackButtonProps,
  type FeedbackButtonLabels,
} from "./FeedbackButton";
export {
  formatFeedbackMail,
  installConsoleErrorBuffer,
  type FeedbackPayload,
} from "./feedback";
