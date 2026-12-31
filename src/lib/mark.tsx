import { theme } from "./theme";

/** The logo: three syllables, with the middle one stressed. Drawn for ImageResponse. */
export function Mark({ size, rounded = true }: { size: number; rounded?: boolean }) {
  const bar = (height: number, color: string) => (
    <div
      style={{
        width: size * 0.16,
        height: size * height,
        borderRadius: size * 0.05,
        background: color,
      }}
    />
  );
  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: size * 0.08,
        background: theme.accent,
        borderRadius: rounded ? size * 0.22 : 0,
      }}
    >
      {bar(0.26, theme.onAccent)}
      {bar(0.64, theme.highlight)}
      {bar(0.26, theme.onAccent)}
    </div>
  );
}
