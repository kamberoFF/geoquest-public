import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgSlb = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 800 400"
    {...props}
  >
    <Path fill="#0051ba" d="M0 400V0h800z" />
    <Path fill="#215b33" d="M0 400h800V0z" />
    <Path stroke="#fcd116" strokeWidth={36} d="M0 400 800 0" />
    <G transform="translate(140 120)">
      <G id="slb_svg__d" fill="#fff">
        <G id="slb_svg__c">
          <G id="slb_svg__b">
            <Path
              id="slb_svg__a"
              d="M0-40V0h20z"
              transform="rotate(18 0 -40)"
            />
            <Use xlinkHref="#slb_svg__a" transform="scale(-1 1)" />
          </G>
          <Use xlinkHref="#slb_svg__b" transform="rotate(72)" />
        </G>
        <Use xlinkHref="#slb_svg__b" transform="rotate(-72)" />
        <Use xlinkHref="#slb_svg__c" transform="rotate(144)" />
      </G>
      <G id="slb_svg__g" transform="rotate(40.6)">
        <Use
          xlinkHref="#slb_svg__d"
          id="slb_svg__e"
          x={-104}
          transform="rotate(-40.6 -104 0)"
        />
        <Use xlinkHref="#slb_svg__e" x={208} />
      </G>
      <Use xlinkHref="#slb_svg__g" transform="scale(-1 1)" />
    </G>
  </Svg>
);
export default SvgSlb;
