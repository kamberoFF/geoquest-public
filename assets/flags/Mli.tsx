import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMli = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 300" {...props}>
    <Path fill="#14b53a" d="M0 0h150v300H0z" />
    <Path fill="#fcd116" d="M150 0h150v300H150z" />
    <Path fill="#ce1126" d="M300 0h150v300H300z" />
  </Svg>
);
export default SvgMli;
