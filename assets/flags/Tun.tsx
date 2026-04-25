import * as React from "react";
import Svg, { G, Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTun = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -40 120 80" {...props}>
    <G fill="#e70013">
      <Path d="M-60-40H60v80H-60z" />
      <Circle r={20} fill="#fff" />
      <Circle r={15} />
      <Circle cx={4} r={12} fill="#fff" />
      <Path d="m-5 0 16.281-5.29L1.22 8.56V-8.56L11.28 5.29z" />
    </G>
  </Svg>
);
export default SvgTun;
