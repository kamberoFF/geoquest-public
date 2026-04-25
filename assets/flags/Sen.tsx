import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSen = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 900 600"
    {...props}
  >
    <Path fill="#00853f" d="M0 0h300v600H0z" />
    <Path fill="#fdef42" d="M300 0h300v600H300z" />
    <Path fill="#e31b23" d="M600 0h300v600H600z" />
    <G fill="#00853f" transform="translate(450 300)">
      <G id="sen_svg__b">
        <Path id="sen_svg__a" d="M0-100V0h50z" transform="rotate(18 0 -100)" />
        <Use xlinkHref="#sen_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#sen_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#sen_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#sen_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#sen_svg__b" transform="rotate(288)" />
    </G>
  </Svg>
);
export default SvgSen;
