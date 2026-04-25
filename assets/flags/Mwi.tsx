import * as React from "react";
import Svg, { Path, G, Circle, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMwi = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-225 -114 450 300"
    {...props}
  >
    <Path d="M-225-114h450v300h-450z" />
    <G fill="#CE1126">
      <Circle r={64.5} />
      <Path d="M-225-14h450V86h-450z" />
      <G id="mwi_svg__e">
        <G id="mwi_svg__d">
          <G id="mwi_svg__c">
            <G id="mwi_svg__b">
              <Path
                id="mwi_svg__a"
                d="M0-102c-2.2 0-3 3.3-3 6.5 0 8 1 12 3 23.5 2.04-11.5 3-15.6 3-23.5 0-3.3-1-6.5-3-6.5"
              />
              <Use xlinkHref="#mwi_svg__a" transform="rotate(5)" />
            </G>
            <Use xlinkHref="#mwi_svg__b" transform="rotate(10)" />
          </G>
          <Use xlinkHref="#mwi_svg__c" transform="rotate(20)" />
        </G>
        <Use xlinkHref="#mwi_svg__d" transform="rotate(40)" />
      </G>
      <Use xlinkHref="#mwi_svg__e" transform="rotate(-80)" />
    </G>
    <Path d="M-225-21.5h450v7.5h-450z" />
    <Path fill="#339E35" d="M-225 86h450v100h-450z" />
  </Svg>
);
export default SvgMwi;
