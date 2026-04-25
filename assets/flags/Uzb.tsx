import * as React from "react";
import Svg, { Path, Circle, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgUzb = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 500 250"
    {...props}
  >
    <Path fill="#1eb53a" d="M0 0h500v250H0z" />
    <Path fill="#0099b5" d="M0 0h500v125H0z" />
    <Path fill="#ce1126" d="M0 80h500v90H0z" />
    <Path fill="#fff" d="M0 85h500v80H0z" />
    <Circle cx={70} cy={40} r={30} fill="#fff" />
    <Circle cx={80} cy={40} r={30} fill="#0099b5" />
    <G fill="#fff" transform="translate(136 64)">
      <G id="uzb_svg__e">
        <G id="uzb_svg__d">
          <G id="uzb_svg__c">
            <G id="uzb_svg__b">
              <Path id="uzb_svg__a" d="M0-6v6h3" transform="rotate(18 0 -6)" />
              <Use xlinkHref="#uzb_svg__a" transform="scale(-1 1)" />
            </G>
            <Use xlinkHref="#uzb_svg__b" transform="rotate(72)" />
          </G>
          <Use xlinkHref="#uzb_svg__b" transform="rotate(-72)" />
          <Use xlinkHref="#uzb_svg__c" transform="rotate(144)" />
        </G>
        <Use xlinkHref="#uzb_svg__d" y={-24} />
        <Use xlinkHref="#uzb_svg__d" y={-48} />
      </G>
      <Use xlinkHref="#uzb_svg__e" x={24} />
      <Use xlinkHref="#uzb_svg__e" x={48} />
      <Use xlinkHref="#uzb_svg__d" x={-48} />
      <Use xlinkHref="#uzb_svg__d" x={-24} />
      <Use xlinkHref="#uzb_svg__d" x={-24} y={-24} />
    </G>
  </Svg>
);
export default SvgUzb;
