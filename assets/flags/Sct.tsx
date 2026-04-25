import * as React from "react";
import type { SvgProps } from "react-native-svg";
import Svg, { Path, Rect } from "react-native-svg";
const SvgSct = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600" {...props}>
    <Rect width="100%" height="100%" fill="#005EB8" />
    <Path stroke="#fff" strokeWidth={120} d="m0 0 1000 600M0 600 1000 0" />
  </Svg>
);
export default SvgSct;
