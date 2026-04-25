import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgPlw = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" {...props}>
    <Path fill="#4aadd6" d="M0 0h800v500H0z" />
    <Circle cx={350} cy={250} r={150} fill="#ffde00" />
  </Svg>
);
export default SvgPlw;
