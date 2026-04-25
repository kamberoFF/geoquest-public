import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTur = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" {...props}>
    <Path fill="#E30A17" d="M0 0h1200v800H0z" />
    <Circle
      cx={425}
      cy={400}
      r={200}
      style={{
        fill: "#fff",
      }}
    />
    <Circle
      cx={475}
      cy={400}
      r={160}
      style={{
        fill: "#e30a17",
      }}
    />
    <Path
      d="m583.334 400 180.901 58.779-111.804-153.885v190.212l111.804-153.885z"
      style={{
        fill: "#fff",
      }}
    />
  </Svg>
);
export default SvgTur;
