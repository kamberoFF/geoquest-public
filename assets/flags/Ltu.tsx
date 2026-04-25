import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLtu = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 3" {...props}>
    <Path fill="#fdb913" d="M0 0h5v3H0z" />
    <Path fill="#c1272d" d="M0 1.5h5V3H0z" />
    <Path fill="#006a44" d="M0 1h5v1H0z" />
  </Svg>
);
export default SvgLtu;
