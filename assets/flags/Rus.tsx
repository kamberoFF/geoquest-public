import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgRus = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 6" {...props}>
    <Path fill="#fff" d="M0 0h9v3H0z" />
    <Path fill="#d52b1e" d="M0 3h9v3H0z" />
    <Path fill="#0039a6" d="M0 2h9v2H0z" />
  </Svg>
);
export default SvgRus;
