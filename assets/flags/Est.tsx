import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgEst = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 990 630" {...props}>
    <Path fill="#4891d9" d="M0 0h990v630H0z" />
    <Path d="M0 210h990v420H0z" />
    <Path fill="#fff" d="M0 420h990v210H0z" />
  </Svg>
);
export default SvgEst;
