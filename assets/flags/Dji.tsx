import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgDji = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 10" {...props}>
    <Path
      d="M0 0h15v10H0z"
      style={{
        fill: "#6ab2e7",
      }}
    />
    <Path
      d="M0 5h15v5H0z"
      style={{
        fill: "#12ad2b",
      }}
    />
    <Path
      d="M0 0v10l4.33-2.5L8.66 5 4.33 2.5z"
      style={{
        fill: "#fff",
      }}
    />
    <Path
      d="m3.314 3.75.31.955H4.63l-.813.59.31.955-.812-.59-.812.59.31-.955L2 4.705h1.004z"
      style={{
        fill: "#d7141a",
      }}
    />
  </Svg>
);
export default SvgDji;
