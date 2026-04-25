import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBwa = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24" {...props}>
    <Path fill="#75aadb" d="M0 0h36v24H0z" />
    <Path fill="#fff" d="M0 9h36v6H0z" />
    <Path d="M0 10h36v4H0z" />
  </Svg>
);
export default SvgBwa;
