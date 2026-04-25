import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgDnk = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 280" {...props}>
    <Path fill="#c60c30" d="M0 0h370v280H0z" />
    <Path fill="#fff" d="M120 0h40v280h-40z" />
    <Path fill="#fff" d="M0 120h370v40H0z" />
  </Svg>
);
export default SvgDnk;
