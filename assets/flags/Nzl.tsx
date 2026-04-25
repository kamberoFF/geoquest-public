import * as React from "react";
import Svg, { Defs, ClipPath, Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgNzl = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 1200 600"
    {...props}
  >
    <Defs>
      <ClipPath id="nzl_svg__b">
        <Path d="M0 0h600v300H0z" />
      </ClipPath>
      <ClipPath id="nzl_svg__c">
        <Path d="m0 0 300 150H0zm300 0h300L300 150zm0 150h300v150zm0 0v150H0z" />
      </ClipPath>
      <G id="nzl_svg__d">
        <G id="nzl_svg__a">
          <Path d="M0-.325v.5l1-.5z" />
          <Path d="m.191.263-.294-.405L1-.325z" />
        </G>
        <Use xlinkHref="#nzl_svg__a" transform="scale(-1 1)" />
        <Use xlinkHref="#nzl_svg__a" transform="rotate(72 0 0)" />
        <Use xlinkHref="#nzl_svg__a" transform="rotate(-72 0 0)" />
        <Use xlinkHref="#nzl_svg__a" transform="scale(-1 1)rotate(72)" />
      </G>
    </Defs>
    <Path fill="#00247d" d="M0 0h1200v600H0z" />
    <Path
      stroke="#fff"
      strokeWidth={60}
      d="m0 0 600 300M0 300 600 0"
      clipPath="url(#nzl_svg__b)"
    />
    <Path
      stroke="#cc142b"
      strokeWidth={40}
      d="m0 0 600 300M0 300 600 0"
      clipPath="url(#nzl_svg__c)"
    />
    <Path
      stroke="#fff"
      strokeWidth={100}
      d="M300 0v300M0 150h600"
      clipPath="url(#nzl_svg__b)"
    />
    <Path
      stroke="#cc142b"
      strokeWidth={60}
      d="M300 0v300M0 150h600"
      clipPath="url(#nzl_svg__b)"
    />
    <Use
      xlinkHref="#nzl_svg__d"
      fill="#fff"
      transform="translate(900 120)scale(45.4)"
    />
    <Use
      xlinkHref="#nzl_svg__d"
      fill="#cc142b"
      transform="matrix(30 0 0 30 900 120)"
    />
    <G transform="rotate(82 900 240)">
      <Use
        xlinkHref="#nzl_svg__d"
        fill="#fff"
        transform="rotate(-82 519.022 -457.666)scale(40.4)"
      />
      <Use
        xlinkHref="#nzl_svg__d"
        fill="#cc142b"
        transform="rotate(-82 519.022 -457.666)scale(25)"
      />
    </G>
    <G transform="rotate(82 900 240)">
      <Use
        xlinkHref="#nzl_svg__d"
        fill="#fff"
        transform="rotate(-82 668.57 -327.666)scale(45.4)"
      />
      <Use
        xlinkHref="#nzl_svg__d"
        fill="#cc142b"
        transform="rotate(-82 668.57 -327.666)scale(30)"
      />
    </G>
    <Use
      xlinkHref="#nzl_svg__d"
      fill="#fff"
      transform="translate(900 480)scale(50.4)"
    />
    <Use
      xlinkHref="#nzl_svg__d"
      fill="#cc142b"
      transform="matrix(35 0 0 35 900 480)"
    />
  </Svg>
);
export default SvgNzl;
