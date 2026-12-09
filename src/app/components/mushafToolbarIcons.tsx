/** Owner-approved Lucide scope for reading toolbars; other product icons retain their layer. */
import { forwardRef } from "react";
import {
  Play as PlayIcon,
  Pause as PauseIcon,
  Bookmark as BookmarkIcon,
  BookOpenText as BookOpenTextIcon,
  Languages as LanguagesIcon,
  SlidersHorizontal as SlidersIcon,
  Maximize as MaximizeIcon,
  Minimize as MinimizeIcon,
  PanelRight as PanelRightIcon,
  PanelLeft as PanelLeftIcon,
  PanelRightClose as RightCloseIcon,
  PanelRightOpen as RightOpenIcon,
  PanelLeftClose as LeftCloseIcon,
  PanelLeftOpen as LeftOpenIcon,
  PictureInPicture2 as FloatIcon,
  GripHorizontal as GripIcon,
  Ellipsis as EllipsisIcon,
  Menu as MenuIcon,
  ArrowRight as RightIcon,
  ArrowLeft as LeftIcon,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
function toolbarIcon(Icon: LucideIcon) {
  return forwardRef<SVGSVGElement, LucideProps>(function ToolbarIcon(props, ref) {
    return <Icon {...props} ref={ref} size={24} strokeWidth={1.75} aria-hidden="true" />;
  });
}
export const Play = toolbarIcon(PlayIcon),
  Pause = toolbarIcon(PauseIcon),
  Bookmark = toolbarIcon(BookmarkIcon),
  BookOpenText = toolbarIcon(BookOpenTextIcon),
  Languages = toolbarIcon(LanguagesIcon),
  SlidersHorizontal = toolbarIcon(SlidersIcon),
  Maximize = toolbarIcon(MaximizeIcon),
  Minimize = toolbarIcon(MinimizeIcon),
  PanelRight = toolbarIcon(PanelRightIcon),
  PanelLeft = toolbarIcon(PanelLeftIcon),
  PanelRightClose = toolbarIcon(RightCloseIcon),
  PanelRightOpen = toolbarIcon(RightOpenIcon),
  PanelLeftClose = toolbarIcon(LeftCloseIcon),
  PanelLeftOpen = toolbarIcon(LeftOpenIcon),
  PictureInPicture2 = toolbarIcon(FloatIcon),
  GripHorizontal = toolbarIcon(GripIcon),
  Ellipsis = toolbarIcon(EllipsisIcon),
  Menu = toolbarIcon(MenuIcon),
  ArrowRight = toolbarIcon(RightIcon),
  ArrowLeft = toolbarIcon(LeftIcon);
