import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSur = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" {...props}>
    <Path fill="#377e3f" d="M0 0h900v600H0z" />
    <Path fill="#fff" d="M0 120h900v360H0z" />
    <Path fill="#b40a2d" d="M0 180h900v240H0z" />
    <Path
      fill="#ecc81d"
      d="m450 191.459 70.534 217.082-184.661-134.164h228.254L379.466 408.541z"
    />
  </Svg>
);
export default SvgSur;
