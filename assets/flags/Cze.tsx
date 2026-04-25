import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCze = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#d7141a" d="M0 0h900v600H0z" />
    <Path fill="#fff" d="M0 0h900v300H0z" />
    <Path fill="#11457e" d="M450 300 0 0v600z" />
  </Svg>
);
export default SvgCze;
