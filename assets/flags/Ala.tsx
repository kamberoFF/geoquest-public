import * as React from "react";
import Svg, { Path, G } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgAla = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 850" {...props}>
    <Path fill="#0053a5" d="M0 0h1300v850H0z" />
    <G fill="#ffce00">
      <Path d="M400 0h250v850H400z" />
      <Path d="M0 300h1300v250H0z" />
    </G>
    <G fill="#d21034">
      <Path d="M475 0h100v850H475z" />
      <Path d="M0 375h1300v100H0z" />
    </G>
  </Svg>
);
export default SvgAla;
