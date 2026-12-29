import { StyleSheet, Text, type TextProps } from "react-native";
import { colors, fonts } from "@/theme";

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 44, lineHeight: 46, color: colors.bone, textTransform: "uppercase" },
  eyebrow: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 16, letterSpacing: 1.8, color: colors.smoke, textTransform: "uppercase" },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 21, color: colors.bone },
  body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.fog },
  caption: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.fog },
});

export interface AppTextProps extends TextProps {
  variant?: keyof typeof styles;
}

export function AppText({ variant = "body", style, ...props }: AppTextProps) {
  return (
    <Text
      accessibilityRole={variant === "display" ? "header" : undefined}
      maxFontSizeMultiplier={variant === "display" ? 1.3 : 1.6}
      {...props}
      style={[styles[variant], style]}
    />
  );
}
