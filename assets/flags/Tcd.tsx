import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTcd = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path
      d="M0 0h900v600H0z"
      style={{
        fill: "#002664",
      }}
    />
    <Path
      d="M300 0h600v600H300z"
      style={{
        fill: "#fecb00",
      }}
    />
    <Path
      d="M600 0h300v600H600z"
      style={{
        fill: "#c60c30",
      }}
    />
  </Svg>
);
export default SvgTcd;
