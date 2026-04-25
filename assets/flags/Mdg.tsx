import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMdg = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#fff" d="M0 0h900v600H0z" />
    <Path fill="#fc3d32" d="M300 0h600v600H300z" />
    <Path fill="#007e3a" d="M300 300h600v300H300z" />
  </Svg>
);
export default SvgMdg;
