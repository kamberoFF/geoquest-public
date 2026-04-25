import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSdn = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 6" {...props}>
    <Path fill="#D21034" d="M0 0h12v2H0z" />
    <Path fill="#fff" d="M0 2h12v2H0z" />
    <Path d="M0 4h12v2H0z" />
    <Path fill="#007229" d="m0 0 4 3-4 3z" />
  </Svg>
);
export default SvgSdn;
