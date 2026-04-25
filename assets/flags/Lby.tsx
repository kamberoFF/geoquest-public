import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgLby = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" {...props}>
    <Path fill="#239E46" d="M0 0h1000v500H0z" />
    <Path d="M0 0h1000v375H0z" />
    <Path fill="#E70013" d="M0 0h1000v125H0z" />
    <Path
      fill="#FFF"
      d="M544.2 205.8a54.3 54.3 0 1 0 0 88.4 62.5 62.5 0 1 1 0-88.4M530.4 250l84.1-27.3-52 71.5v-88.4l52 71.5z"
    />
  </Svg>
);
export default SvgLby;
