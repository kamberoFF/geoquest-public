import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgIsl = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2500 1800" {...props}>
    <Path fill="#003897" d="M0 0h2500v1800H0" />
    <Path fill="#fff" d="M700 0h400v1800H700M0 700h2500v400H0" />
    <Path fill="#d72828" d="M800 0h200v1800H800M0 800h2500v200H0" />
  </Svg>
);
export default SvgIsl;
