import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSyc = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 450" {...props}>
    <Path fill="#d62828" d="M0 450h900V0H0z" />
    <Path fill="#fcd856" d="M0 450V0h600z" />
    <Path fill="#003f87" d="M0 450V0h300z" />
    <Path fill="#fff" d="M0 450h900V150z" />
    <Path fill="#007a3d" d="M0 450h900V300z" />
  </Svg>
);
export default SvgSyc;
