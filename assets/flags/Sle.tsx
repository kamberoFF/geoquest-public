import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSle = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 300" {...props}>
    <Path fill="#1EB53A" d="M0 0h450v100H0z" />
    <Path
      d="M0 100h450v100H0z"
      style={{
        fill: "#fff",
      }}
    />
    <Path fill="#0072C6" d="M0 200h450v100H0z" />
  </Svg>
);
export default SvgSle;
