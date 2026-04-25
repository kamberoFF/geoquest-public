import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgIrl = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" {...props}>
    <Path fill="#009B48" d="M0 0h400v600H0z" />
    <Path fill="#fff" d="M400 0h400v600H400z" />
    <Path fill="#FF7900" d="M800 0h400v600H800z" />
  </Svg>
);
export default SvgIrl;
