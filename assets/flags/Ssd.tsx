import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSsd = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10" {...props}>
    <Path
      d="M0 7h20v3H0z"
      style={{
        fill: "#078930",
      }}
    />
    <Path
      d="M0 3h20v4H0z"
      style={{
        fill: "#fff",
      }}
    />
    <Path
      d="M0 0h20v3H0z"
      style={{
        fill: "#000",
      }}
    />
    <Path
      d="M0 3.5h20v3H0z"
      style={{
        fill: "#da121a",
      }}
    />
    <Path
      d="m0 0 8.66 5L0 10z"
      style={{
        fill: "#0f47af",
      }}
    />
    <Path fill="#FCDD09" d="m1.287 5 2.894.94-1.789-2.462v3.044l1.79-2.462z" />
  </Svg>
);
export default SvgSsd;
