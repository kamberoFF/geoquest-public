import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgIrn = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 630 360"
    {...props}
  >
    <Path fill="#da0000" d="M0 0h630v360H0z" />
    <Path fill="#fff" d="M0 0h630v240H0z" />
    <Path fill="#239f40" d="M0 0h630v120H0z" />
    <G transform="translate(8.4 100.4)">
      <G id="irn_svg__e">
        <G id="irn_svg__c" fill="none" stroke="#fff" strokeWidth={2}>
          <Path
            id="irn_svg__b"
            d="M0 1h26M1 10V5h8v4h8V5h-5M4 9h2m20 0h-5V5h8m0-5v9h8V0m-4 0v9"
            transform="scale(1.4)"
          />
          <Path id="irn_svg__a" d="M0 7h9m1 0h9" transform="scale(2.8)" />
          <Use xlinkHref="#irn_svg__a" y={120} />
          <Use xlinkHref="#irn_svg__b" y={145.2} />
        </G>
        <G id="irn_svg__d">
          <Use xlinkHref="#irn_svg__c" x={56} />
          <Use xlinkHref="#irn_svg__c" x={112} />
          <Use xlinkHref="#irn_svg__c" x={168} />
        </G>
      </G>
      <Use xlinkHref="#irn_svg__d" x={168} />
      <Use xlinkHref="#irn_svg__e" x={392} />
    </G>
    <G fill="#da0000" transform="matrix(45 0 0 45 315 180)">
      <G id="irn_svg__f">
        <Path d="M-.548.836A.912.912 0 0 0 .329-.722 1 1 0 0 1-.548.836" />
        <Path d="M.618.661A.764.764 0 0 0 .422-.74 1 1 0 0 1 .618.661M0 1l-.05-1L0-.787a.3.3 0 0 0 .118.099V-.1l-.04.993zM-.02-.85 0-.831a.144.144 0 0 0 .252-.137A.136.136 0 0 1 0-.925" />
      </G>
      <Use xlinkHref="#irn_svg__f" transform="scale(-1 1)" />
    </G>
  </Svg>
);
export default SvgIrn;
