import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMhl = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 570 300"
    {...props}
  >
    <Path fill="#003893" d="M0 0h570v300H0z" />
    <Path fill="#fff" d="M0 295.2V288L570 35v87.4z" />
    <Path fill="#dd7500" d="M0 290.4v-4.8L570 4.8v58.8z" />
    <G fill="#fff" transform="translate(109.536 109.536)">
      <G id="mhl_svg__b">
        <Path d="M0-93 5.59 0H-5.59z" />
        <Path
          id="mhl_svg__a"
          d="M0-66.588 6.824 0H-6.824z"
          transform="rotate(15)"
        />
        <Use xlinkHref="#mhl_svg__a" transform="rotate(15)" />
        <Use xlinkHref="#mhl_svg__a" transform="rotate(30)" />
        <Use xlinkHref="#mhl_svg__a" transform="rotate(45)" />
        <Use xlinkHref="#mhl_svg__a" transform="rotate(60)" />
      </G>
      <Use xlinkHref="#mhl_svg__b" transform="rotate(90)" />
      <Use xlinkHref="#mhl_svg__b" transform="rotate(180)" />
      <Use xlinkHref="#mhl_svg__b" transform="rotate(270)" />
    </G>
  </Svg>
);
export default SvgMhl;
