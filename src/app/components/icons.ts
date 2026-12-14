/**
 * Product icon contract.
 *
 * Interface icons use the official Untitled UI line icon package. Product
 * symbols such as the prayer beads are defined in this shared layer with
 * matching stroke and sizing. Legacy aliases keep call sites concise.
 */
export {
  ActivityHeart as Leaf,
  AlignRight,
  AlertTriangle,
  Announcement01 as Announcement,
  ArrowLeft,
  ArrowNext,
  ArrowPrevious,
  ArrowRight,
  ArrowCircleRight,
  BarChart03 as BarChart3,
  BatteryFull,
  Bell01 as Bell,
  BookOpen01 as BookOpen,
  Check,
  Check as CheckIcon,
  CheckCircle as CheckCircle2,
  Calendar,
  Clock,
  ClockCheck,
  ClockRewind,
  ClockFastForward,
  Repeat01 as Repeat,
  ChevronDown,
  ChevronDown as ChevronDownIcon,
  ChevronLeft,
  ChevronNext,
  ChevronNext as ChevronRightIcon,
  ChevronPrevious,
  Bookmark,
  BookmarkAdd,
  BookmarkCheck,
  Brush01 as Brush,
  ChevronPrevious as ChevronLeftIcon,
  ChevronRight,
  ChevronUp,
  ChevronUp as ChevronUpIcon,
  Circle as CircleIcon,
  CloudOff,
  CloudSun02 as CloudSun,
  Contrast01 as Contrast,
  Compass03 as Compass,
  Copy04 as Copy,
  Database01 as Database,
  DotsGrid as GripVerticalIcon,
  DotsHorizontal as MoreHorizontal,
  DotsHorizontal as MoreHorizontalIcon,
  DotsVertical as MoreVertical,
  DotsVertical as MoreVerticalIcon,
  Download01 as Download,
  Eye,
  EyeOff,
  Feather,
  File06 as FileText,
  Heart,
  Headphones01 as Headphones,
  HelpCircle,
  Home01 as Home,
  InfoCircle as Info,
  Keyboard01 as Keyboard,
  Globe01 as Globe,
  Grid01 as Grid,
  LayoutLeft as PanelLeftIcon,
  Browser as FloatingPanelIcon,
  Lightbulb05 as Lightbulb,
  LinkExternal01 as ExternalLink,
  Lock01 as Lock,
  List,
  LogOut01 as LogOut,
  MarkerPin01 as MapPin,
  Maximize01 as Maximize,
  Maximize02 as ExpandCorners,
  Menu02 as Menu,
  MessageChatCircle as MessageChat,
  Minimize01 as Minimize,
  Minimize02 as CollapseCorners,
  Minus,
  Minus as MinusIcon,
  Moon01 as Moon,
  MoonStar,
  PauseCircle as Pause,
  Plus,
  Phone,
  Phone01 as Smartphone,
  Play,
  RefreshCcw01 as RotateCcw,
  RefreshCw01 as RefreshCw,
  // Distinct from RotateCcw, which the design system reserves for reset/restart.
  ReverseLeft as Undo,
  Route,
  SearchMd as Search,
  SearchMd as SearchIcon,
  Settings01 as Settings,
  Share07 as Share2,
  Share07 as ShareExport,
  Signal03 as Signal,
  SkipBack,
  SkipForward,
  StopSquare,
  Stars01 as Stars,
  Star01 as Star,
  Stars01 as Sparkles,
  Sliders01 as SlidersHorizontal,
  Sun,
  Target02 as Locate,
  Sunrise,
  Sunset,
  SwitchHorizontal01 as SwitchHorizontal,
  // Word meanings, which used to borrow BookOpen from the benefit sheet: two
  // different actions cannot share one glyph and stay legible.
  Translate01 as Translate,
  TrendUp01 as Sprout,
  Type01 as TypeIcon,
  Type01 as Type,
  Upload01 as Upload,
  User01 as User,
  Users01 as Users,
  Users01,
  VolumeMax as Volume2,
  VolumeX,
  Wifi,
  Heart as Coffee,
  Building02 as Building,
  Droplets01 as Droplets,
  Dropper,
  Map01 as Plane,
  XClose as X,
  XClose as XIcon,
  Zap,
  Zap as Flame,
  Zap as Spark,
} from "@untitledui/icons";

import { createElement, type SVGProps } from "react";

/** Standalone bars for the already circular playback control. */
export function PauseBars({ size = 24, ...props }: { size?: number } & SVGProps<SVGSVGElement>) {
  return createElement(
    "svg",
    { width: size, height: size, viewBox: "0 0 24 24", fill: "currentColor", ...props },
    createElement("rect", { x: 5, y: 4, width: 5, height: 16, rx: 1.25 }),
    createElement("rect", { x: 14, y: 4, width: 5, height: 16, rx: 1.25 }),
  );
}

/** Devotional tap gesture: a pointing hand and touch ripple, matching line icons. */
export function HandTap({ size = 24, ...props }: { size?: number } & SVGProps<SVGSVGElement>) {
  return createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": true,
      ...props,
    },
    createElement("path", { d: "M7 9a5 5 0 1 1 8 0" }),
    createElement("path", {
      d: "M9 15V7a2 2 0 0 1 4 0v6l1-1a1.5 1.5 0 0 1 2.5 1l1-1a1.5 1.5 0 0 1 2.5 1v4c0 3-2 5-5 5h-2c-1.5 0-2.5-.6-3.5-1.8L5 16.5a1.8 1.8 0 0 1 2.5-2.5L9 15Z",
    }),
  );
}

export function Mosque({
  size = 20,
  className,
  ...props
}: { size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className,
      ...props,
    },
    createElement("path", { d: "M12 2v2" }),
    createElement("path", { d: "M12 4c-3 0-5 2.5-5 5.5V19h10V9.5c0-3-2-5.5-5-5.5z" }),
    createElement("path", { d: "M10 19v-3a2 2 0 0 1 4 0v3" }),
    createElement("path", { d: "M4 11v8" }),
    createElement("path", { d: "M20 11v8" }),
    createElement("path", { d: "M2 19h20" }),
    createElement("path", { d: "M3.5 11 7 8" }),
    createElement("path", { d: "M20.5 11 17 8" }),
  );
}

export function PrayerRug({
  size = 20,
  className,
  ...props
}: { size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className,
      ...props,
    },
    createElement("rect", { x: "5", y: "3", width: "14", height: "18", rx: "2" }),
    createElement("path", { d: "M9 15v-4.5c0-1.7 1.3-3 3-3s3 1.3 3 3V15" }),
    createElement("path", { d: "M5 6h14" }),
    createElement("path", { d: "M5 18h14" }),
  );
}

export function PrayerBeads({
  size = 20,
  className,
  ...props
}: { size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className,
      ...props,
    },
    createElement("circle", { cx: "12", cy: "9", r: "6" }),
    createElement("circle", { cx: "12", cy: "3", r: "1", fill: "currentColor" }),
    createElement("circle", { cx: "18", cy: "9", r: "1", fill: "currentColor" }),
    createElement("circle", { cx: "6", cy: "9", r: "1", fill: "currentColor" }),
    createElement("circle", { cx: "12", cy: "15", r: "1.2", fill: "currentColor" }),
    createElement("path", { d: "M12 16.5v3.5" }),
    createElement("path", { d: "M10 22l2-2 2 2" }),
  );
}

/** Prayer beads, drawn within the shared product icon layer. */
export function Tasbih({
  size = 20,
  className,
  ...props
}: { size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      className,
      ...props,
    },
    createElement("ellipse", { cx: 12, cy: 9, rx: 7.5, ry: 7.5, strokeWidth: 0.8 }),
    ...Array.from({ length: 11 }, (_, i) => {
      const a = (i * Math.PI * 2) / 11 + Math.PI / 2;
      return createElement("circle", {
        key: i,
        cx: 12 + 7.5 * Math.cos(a),
        cy: 9 + 7.5 * Math.sin(a),
        r: 1.25,
        fill: "currentColor",
        strokeWidth: 0,
      });
    }),
    createElement("path", { d: "M12 17v2m-1 0h2l1 3h-4z", strokeLinecap: "round", strokeLinejoin: "round" }),
  );
}
