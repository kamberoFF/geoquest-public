import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCiv = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 300" {...props}>
    <Path fill="#fff" d="M0 0h450v300H0z" />
    <Path fill="#f77f00" d="M0 0h150v300H0z" />
    <Path fill="#009e60" d="M300 0h150v300H300z" />
  </Svg>
);
export default SvgCiv;
