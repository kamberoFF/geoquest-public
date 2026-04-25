import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgKwt = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 6" {...props}>
    <Path fill="#007a3d" d="M0 0h12v2H0z" />
    <Path fill="#fff" d="M0 2h12v2H0z" />
    <Path fill="#ce1126" d="M0 4h12v2H0z" />
    <Path d="m0 0 3 2v2L0 6z" />
  </Svg>
);
export default SvgKwt;
