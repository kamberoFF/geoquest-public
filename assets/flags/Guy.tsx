import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGuy = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" {...props}>
    <Path fill="#009e49" d="M0 0h500v300H0z" />
    <Path fill="#fff" d="m0 0 500 150L0 300z" />
    <Path fill="#fcd116" d="M0 13.05 456 150 0 286.95z" />
    <Path d="m0 0 250 150L0 300z" />
    <Path fill="#ce1126" d="M0 17.5 220.85 150 0 282.5z" />
  </Svg>
);
export default SvgGuy;
