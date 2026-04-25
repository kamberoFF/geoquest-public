import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTha = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#ED1C24" d="M0 0h900v600H0z" />
    <Path fill="#fff" d="M0 100h900v400H0z" />
    <Path fill="#241D4F" d="M0 200h900v200H0z" />
  </Svg>
);
export default SvgTha;
