import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCod = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" {...props}>
    <Path
      d="M0 0h800v600H0z"
      style={{
        fill: "#007fff",
      }}
    />
    <Path
      d="M36 120h84l26-84 26 84h84l-68 52 26 84-68-52-68 52 26-84zM750 0 0 450v150h50l750-450V0z"
      style={{
        fill: "#f7d618",
      }}
    />
    <Path
      d="M800 0 0 480v120l800-480z"
      style={{
        fill: "#ce1021",
      }}
    />
  </Svg>
);
export default SvgCod;
