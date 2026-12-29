import { Tabs } from "expo-router";
import ChartColumn from "lucide-react-native/icons/chart-column";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import House from "lucide-react-native/icons/house";
import Salad from "lucide-react-native/icons/salad";
import UserRound from "lucide-react-native/icons/user-round";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "@/theme";

const TABS = [
  { name: "index", title: "Home", icon: House },
  { name: "programs", title: "Programs", icon: Dumbbell },
  { name: "nutrition", title: "Nutrition", icon: Salad },
  { name: "progress", title: "Progress", icon: ChartColumn },
  { name: "profile", title: "Profile", icon: UserRound },
] as const;

const TAB_BAR_HEIGHT = 60;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.ink },
        tabBarActiveTintColor: colors.ember,
        tabBarInactiveTintColor: colors.fog,
        tabBarStyle: {
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingTop: 4,
          backgroundColor: colors.coal,
          borderTopColor: colors.line,
        },
        tabBarLabelStyle: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
      }}
    >
      {TABS.map(({ name, title, icon: Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color }) => <Icon color={color} size={22} /> }}
        />
      ))}
    </Tabs>
  );
}
