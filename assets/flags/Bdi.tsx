import * as React from "react";
import Svg, { Defs, Use, G, Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgBdi = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 500 300"
    {...props}
  >
    <Defs>
      <Use xlinkHref="#bdi_svg__f" id="bdi_svg__g" x={250} y={106} />
      <G id="bdi_svg__f" fill="#1eb53a">
        <G id="bdi_svg__e">
          <G id="bdi_svg__d">
            <G id="bdi_svg__b">
              <Path
                id="bdi_svg__a"
                d="M0-20V0h20"
                transform="rotate(30 0 -20)"
              />
              <Use xlinkHref="#bdi_svg__a" transform="scale(-1 1)" />
            </G>
            <Use xlinkHref="#bdi_svg__b" transform="rotate(120)" />
            <Use xlinkHref="#bdi_svg__b" transform="rotate(240)" />
          </G>
          <Use xlinkHref="#bdi_svg__d" transform="rotate(180)" />
        </G>
        <Use xlinkHref="#bdi_svg__e" fill="#ce1126" transform="scale(.82)" />
      </G>
    </Defs>
    <Path fill="#ce1126" d="M0 0h500L0 300h500z" />
    <Path fill="#1eb53a" d="M0 0v300L500 0v300z" />
    <Path stroke="#fff" strokeWidth={40} d="m0 0 500 300m0-300L0 300" />
    <Circle cx={250} cy={150} r={85} fill="#fff" />
    <Use xlinkHref="#bdi_svg__g" />
    <Use xlinkHref="#bdi_svg__g" transform="rotate(120 250 150)" />
    <Use xlinkHref="#bdi_svg__g" transform="rotate(240 250 150)" />
  </Svg>
);
export default SvgBdi;
