import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgArm = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" {...props}>
    <Path fill="#F2A800" d="M0 0h1200v600H0z" />
    <Path fill="#0033A0" d="M0 0h1200v400H0z" />
    <Path fill="#D90012" d="M0 0h1200v200H0z" />
  </Svg>
);
export default SvgArm;
