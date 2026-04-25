import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgNga = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6 3" {...props}>
    <Path fill="#008751" d="M0 0h6v3H0z" />
    <Path fill="#FFF" d="M2 0h2v3H2z" />
  </Svg>
);
export default SvgNga;
