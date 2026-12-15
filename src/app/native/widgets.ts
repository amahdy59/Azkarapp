import { registerPlugin } from "@capacitor/core";
import { isNativeAndroid } from "./platform";
import { reportError } from "../../lib/observability";

const widgets = registerPlugin<{ openGallery(): Promise<void> }>("AzkarWidgets");
export const nativeWidgetGalleryAvailable = isNativeAndroid;
export async function openNativeWidgetGallery(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    await widgets.openGallery();
    return true;
  } catch (error) {
    reportError(error, "native-widget-gallery");
    return false;
  }
}
