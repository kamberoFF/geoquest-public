import * as React from "react";
import Svg, { Path, G, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMdv = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480" {...props}>
    <Path fill="#D21034" d="M0 0h720v480H0z" />
    <G fill="#007E3A">
      <Path d="M120 120h480v240H120z" />
      <Circle cx={390} cy={240} r={80} fill="#fff" />
      <Circle cx={420} cy={240} r={80} />
    </G>
  </Svg>
);
export default SvgMdv;
