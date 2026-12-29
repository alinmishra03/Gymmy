import { Alert, Linking } from "react-native";
import { SITE_CONFIG } from "@core/config/site";

/** Opens the phone's mail app, or shows the address when there is none. */
export function openSupportEmail() {
  Linking.openURL(`mailto:${SITE_CONFIG.supportEmail}`).catch(() =>
    Alert.alert("No mail app found", `Write to ${SITE_CONFIG.supportEmail} from another device.`)
  );
}
