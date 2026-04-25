import * as React from "react";
import Svg, { Defs, G, Path, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgVen = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 180 120"
    {...props}
  >
    <Defs>
      <G id="ven_svg__d" transform="translate(0 -36)">
        <G id="ven_svg__c">
          <G id="ven_svg__b">
            <Path
              id="ven_svg__a"
              fill="#fff"
              d="M0-5v5h3z"
              transform="rotate(18 0 -5)"
            />
            <Use xlinkHref="#ven_svg__a" transform="scale(-1 1)" />
          </G>
          <Use xlinkHref="#ven_svg__b" transform="rotate(72)" />
        </G>
        <Use xlinkHref="#ven_svg__b" transform="rotate(-72)" />
        <Use xlinkHref="#ven_svg__c" transform="rotate(144)" />
      </G>
    </Defs>
    <Path fill="#cf142b" d="M0 0h180v120H0z" />
    <Path fill="#00247d" d="M0 0h180v80H0z" />
    <Path fill="#fc0" d="M0 0h180v40H0z" />
    <G transform="translate(90 84)">
      <G id="ven_svg__g">
        <G id="ven_svg__e">
          <Use xlinkHref="#ven_svg__d" transform="rotate(10)" />
          <Use xlinkHref="#ven_svg__d" transform="rotate(30)" />
        </G>
        <Use xlinkHref="#ven_svg__e" transform="rotate(40)" />
      </G>
      <Use xlinkHref="#ven_svg__g" transform="rotate(-80)" />
    </G>
  </Svg>
);
export default SvgVen;
