import * as React from "react";
import Svg, { ClipPath, Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgCok = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 600 300"
    {...props}
  >
    <ClipPath id="cok_svg__a">
      <Path d="M0 0v75h350v75h-50zm300 0H150v200H0v-50z" />
    </ClipPath>
    <Path fill="#00247d" d="M0 0h600v300H0z" />
    <Path stroke="#fff" strokeWidth={30} d="m0 0 300 150m0-150L0 150" />
    <Path
      stroke="#cf142b"
      strokeWidth={20}
      d="m0 0 300 150m0-150L0 150"
      clipPath="url(#cok_svg__a)"
    />
    <Path stroke="#fff" strokeWidth={50} d="M150 0v200M0 75h350" />
    <Path stroke="#cf142b" strokeWidth={30} d="M150 0v200M0 75h350" />
    <Path fill="#00247d" d="M300 0v150H0v150h600V0z" />
    <G transform="translate(450 150)">
      <G id="cok_svg__d" fill="#fff" transform="translate(0 -102)">
        <G id="cok_svg__c">
          <Path
            id="cok_svg__b"
            d="M0-22.5V0h12"
            transform="rotate(18 0 -22.5)"
          />
          <Use xlinkHref="#cok_svg__b" transform="scale(-1 1)" />
        </G>
        <Use xlinkHref="#cok_svg__c" transform="rotate(72)" />
        <Use xlinkHref="#cok_svg__c" transform="rotate(144)" />
        <Use xlinkHref="#cok_svg__c" transform="rotate(216)" />
        <Use xlinkHref="#cok_svg__c" transform="rotate(288)" />
      </G>
      <G id="cok_svg__e">
        <Use xlinkHref="#cok_svg__d" transform="rotate(24)" />
        <Use xlinkHref="#cok_svg__d" transform="rotate(48)" />
        <Use xlinkHref="#cok_svg__d" transform="rotate(72)" />
        <Use xlinkHref="#cok_svg__d" transform="rotate(96)" />
        <Use xlinkHref="#cok_svg__d" transform="rotate(120)" />
        <Use xlinkHref="#cok_svg__d" transform="rotate(144)" />
        <Use xlinkHref="#cok_svg__d" transform="rotate(168)" />
      </G>
      <Use xlinkHref="#cok_svg__e" transform="rotate(168)" />
    </G>
  </Svg>
);
export default SvgCok;
