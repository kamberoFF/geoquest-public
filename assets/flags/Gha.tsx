import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGha = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 300" {...props}>
    <Path fill="#006b3f" d="M0 0h450v300H0z" />
    <Path fill="#fcd116" d="M0 0h450v200H0z" />
    <Path fill="#ce1126" d="M0 0h450v100H0z" />
    <Path d="m225 100 32.492 100-85.065-61.803h105.146L192.508 200z" />
  </Svg>
);
export default SvgGha;
