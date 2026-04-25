import * as React from "react";
import Svg, { Path, G } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgVct = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 48" {...props}>
    <Path fill="#009e60" d="M0 0h72v48H0z" />
    <Path fill="#fcd116" d="M0 0h54v48H0z" />
    <Path fill="#0072c6" d="M0 0h18v48H0z" />
    <G fill="#009e60">
      <Path d="m32 34 4 8 4-8-4-8zM27 24l4 8 4-8-4-8zM37 24l4 8 4-8-4-8z" />
    </G>
  </Svg>
);
export default SvgVct;
