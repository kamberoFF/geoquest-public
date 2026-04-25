import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTto = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 18" {...props}>
    <Path fill="#ce1126" d="M0 0h30v18H0z" />
    <Path fill="#fff" d="m0 0 20.825 18H30L9.175 0z" />
    <Path d="m1.53 0 20.824 18h6.117L7.646 0z" />
  </Svg>
);
export default SvgTto;
