import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgChl = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-4 -4 24 16"
    {...props}
  >
    <Path fill="#d52b1e" d="M20 12H-4V-4h24z" />
    <Path fill="#fff" d="M4 4h16v-8H-4z" />
    <Path fill="#0039a6" d="M4 4h-8v-8h8z" />
    <G id="chl_svg__c">
      <G id="chl_svg__b">
        <Path
          id="chl_svg__a"
          fill="#fff"
          d="M0-2v2h1z"
          transform="rotate(18 0 -2)"
        />
        <Use xlinkHref="#chl_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#chl_svg__b" transform="rotate(72)" />
    </G>
    <Use xlinkHref="#chl_svg__b" transform="rotate(-72)" />
    <Use xlinkHref="#chl_svg__c" transform="rotate(144)" />
  </Svg>
);
export default SvgChl;
