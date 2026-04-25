import * as React from "react";
import Svg, { Path, G, Circle, Use } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgPhl = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 180 90"
    {...props}
  >
    <Path fill="#0038a8" d="M0 0h180v90H0z" />
    <Path fill="#ce1126" d="M0 45h180v45H0z" />
    <Path fill="#fff" d="M77.942 45 0 90V0" />
    <G fill="#fcd116" transform="translate(28 45)">
      <Circle r={9} />
      <G id="phl_svg__d">
        <G id="phl_svg__c">
          <G id="phl_svg__b">
            <Path d="m-19 0 1.169 1.169L0 0l-17.831-1.169z" />
            <Path
              id="phl_svg__a"
              d="m-.884.116.05.05L0 0z"
              transform="scale(19.2381)"
            />
            <Use xlinkHref="#phl_svg__a" transform="scale(1 -1)" />
          </G>
          <Use xlinkHref="#phl_svg__b" transform="rotate(45)" />
        </G>
        <Use xlinkHref="#phl_svg__c" transform="rotate(90)" />
      </G>
      <Use xlinkHref="#phl_svg__d" transform="rotate(180)" />
      <G transform="translate(-2.02)">
        <G id="phl_svg__f" transform="translate(37.962)">
          <Path
            id="phl_svg__e"
            d="M5 0 1.618 1.176l-.073 3.58-2.163-2.854-3.427 1.037L-2 0z"
          />
          <Use xlinkHref="#phl_svg__e" transform="scale(1 -1)" />
        </G>
        <Use xlinkHref="#phl_svg__f" transform="rotate(120)" />
        <Use xlinkHref="#phl_svg__f" transform="rotate(-120)" />
      </G>
    </G>
  </Svg>
);
export default SvgPhl;
