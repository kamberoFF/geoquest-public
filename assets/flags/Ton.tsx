import * as React from "react";
import Svg, { G, Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTon = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 48" {...props}>
    <G fill="#c10000">
      <Path d="M0 0h96v48H0z" />
      <Path fill="#fff" d="M0 0h40v24H0z" />
      <Path d="M17 3h6v18h-6z" />
      <Path d="M11 9h18v6H11z" />
    </G>
  </Svg>
);
export default SvgTon;
