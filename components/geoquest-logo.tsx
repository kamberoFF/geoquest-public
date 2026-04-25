import { useAccentColor } from "@/hooks/use-theme-color";
import Svg, { Circle, Line, Path, SvgProps } from "react-native-svg";

type Props = {
  size?: number;
  color?: string;
} & Omit<SvgProps, "width" | "height">;

/**
 * GeoQuest compass-pin logo.
 * Draws a location pin silhouette with an inset compass rose.
 */
export function GeoQuestLogo({ size = 32, color, ...svgProps }: Props) {
  const accent = useAccentColor();
  const fill = color ?? accent;

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      {...svgProps}
    >
      {/* Pin silhouette */}
      <Path
        d="M32 4C20.954 4 12 12.954 12 24c0 14 20 36 20 36s20-22 20-36C52 12.954 43.046 4 32 4z"
        stroke={fill}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Compass circle */}
      <Circle cx={32} cy={24} r={10} stroke={fill} strokeWidth={2} />

      {/* Compass needle — north (filled) */}
      <Path d="M32 14l-3 10h6l-3-10z" fill={fill} />
      {/* Compass needle — south (outline) */}
      <Path
        d="M32 34l3-10h-6l3 10z"
        stroke={fill}
        strokeWidth={1}
        fill="none"
      />

      {/* E–W ticks */}
      <Line x1={22} y1={24} x2={25} y2={24} stroke={fill} strokeWidth={2} />
      <Line x1={39} y1={24} x2={42} y2={24} stroke={fill} strokeWidth={2} />
    </Svg>
  );
}
