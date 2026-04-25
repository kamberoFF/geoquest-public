import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCol = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#fcd116" d="M0 0h900v300H0z" />
    <Path fill="#003893" d="M0 300h900v150H0z" />
    <Path fill="#ce1126" d="M0 450h900v150H0z" />
  </Svg>
);
export default SvgCol;
