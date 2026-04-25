import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgQat = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="none"
    viewBox="0 0 75 18"
    {...props}
  >
    <Path fill="#8d1b3d" d="M0 0h75v18H0z" />
    <Path
      fill="#fff"
      d="M22 18H0V0h22l6 1-6 1 6 1-6 1 6 1-6 1 6 1-6 1 6 1-6 1 6 1-6 1 6 1-6 1 6 1-6 1 6 1z"
    />
  </Svg>
);
export default SvgQat;
