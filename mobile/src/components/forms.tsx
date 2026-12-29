import Check from "lucide-react-native/icons/check";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import Search from "lucide-react-native/icons/search";
import X from "lucide-react-native/icons/x";
import { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, TextInput, type TextInputProps, View } from "react-native";
import { AppText } from "@/components/typography";
import { colors, fonts } from "@/theme";

function ErrorText({ children }: { children: string }) {
  return (
    <AppText accessibilityRole="alert" accessibilityLiveRegion="polite" variant="caption" style={{ color: colors.danger }}>
      {children}
    </AppText>
  );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="title">{label}</AppText>
      {children}
      {error ? <ErrorText>{error}</ErrorText> : hint ? <AppText variant="caption">{hint}</AppText> : null}
    </View>
  );
}

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
}

export function TextField({ label, error, hint, style, ...props }: TextFieldProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={colors.smoke}
        selectionColor={colors.ember}
        {...props}
        style={[styles.input, props.multiline && styles.multiline, error ? { borderColor: colors.danger } : null, style]}
      />
    </Field>
  );
}

export function EmailField(props: TextFieldProps) {
  return (
    <TextField autoCapitalize="none" autoComplete="email" autoCorrect={false} keyboardType="email-address" placeholder="you@example.com" {...props} />
  );
}

export function PasswordField({ label, error, hint, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field label={label} error={error} hint={hint}>
      <View style={[styles.row, error ? { borderColor: colors.danger } : null]}>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={!visible}
          selectionColor={colors.ember}
          {...props}
          style={styles.rowInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? `Hide ${label}` : `Show ${label}`}
          hitSlop={12}
          onPress={() => setVisible(!visible)}
        >
          <Icon size={20} color={colors.fog} />
        </Pressable>
      </View>
    </Field>
  );
}

interface SearchFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
}

export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  return (
    <View style={styles.row}>
      <Search size={18} color={colors.smoke} />
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.smoke}
        returnKeyType="search"
        selectionColor={colors.ember}
        style={styles.rowInput}
        value={value}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={14} onPress={() => onChange("")}>
          <X size={18} color={colors.fog} />
        </Pressable>
      ) : null}
    </View>
  );
}

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  error?: string;
}

export function Checkbox({ label, checked, onChange, error }: CheckboxProps) {
  return (
    <View style={styles.field}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityState={{ checked }}
        onPress={() => onChange(!checked)}
        style={styles.checkRow}
      >
        <View style={[styles.box, checked && styles.boxChecked, error ? { borderColor: colors.danger } : null]}>
          {checked ? <Check size={16} strokeWidth={3} color={colors.ink} /> : null}
        </View>
        <AppText style={styles.checkLabel}>{label}</AppText>
      </Pressable>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
    backgroundColor: colors.coal,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.bone,
  },
  multiline: { minHeight: 140, textAlignVertical: "top" },
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
    backgroundColor: colors.coal,
  },
  rowInput: { flex: 1, minHeight: 46, padding: 0, fontFamily: fonts.sans, fontSize: 16, color: colors.bone },
  checkRow: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 12 },
  box: { width: 24, height: 24, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.smoke, borderRadius: 3 },
  boxChecked: { borderColor: colors.ember, backgroundColor: colors.ember },
  checkLabel: { flex: 1 },
});
