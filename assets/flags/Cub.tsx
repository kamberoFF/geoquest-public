import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCub = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" {...props}>
    <Path
      d="M0 0h800v400H0z"
      style={{
        fill: "#002a8f",
      }}
    />
    <Path
      d="M0 80h800v80H0zM0 240h800v80H0z"
      style={{
        fill: "#fff",
      }}
    />
    <Path
      d="M0 0v400l346.406-200z"
      style={{
        fill: "#cf142b",
      }}
    />
    <Path
      d="M115.469 140 102 181.469H58.406l35.25 25.625-13.469 41.437 35.282-25.625 35.281 25.625-13.469-41.437 35.25-25.625h-43.594z"
      style={{
        fill: "#fff",
      }}
    />
  </Svg>
);
export default SvgCub;
