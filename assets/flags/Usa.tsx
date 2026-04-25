import * as React from "react";
import Svg, { Defs, G, Use, Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgUsa = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 1235 650"
    {...props}
  >
    <Defs>
      <G id="usa_svg__b">
        <Use xlinkHref="#usa_svg__a" transform="rotate(-144)" />
        <Use xlinkHref="#usa_svg__a" transform="rotate(-72)" />
        <Use xlinkHref="#usa_svg__a" />
        <Use xlinkHref="#usa_svg__a" transform="rotate(72)" />
        <Use xlinkHref="#usa_svg__a" transform="rotate(144)" />
      </G>
      <G id="usa_svg__c">
        <Use xlinkHref="#usa_svg__b" x={-0.252} />
        <Use xlinkHref="#usa_svg__b" x={-0.126} />
        <Use xlinkHref="#usa_svg__b" />
        <Use xlinkHref="#usa_svg__b" x={0.126} />
        <Use xlinkHref="#usa_svg__b" x={0.252} />
      </G>
      <G id="usa_svg__d">
        <Use xlinkHref="#usa_svg__c" x={-0.063} />
        <Use xlinkHref="#usa_svg__b" x={0.315} />
      </G>
      <G id="usa_svg__e">
        <Use xlinkHref="#usa_svg__d" />
        <Use xlinkHref="#usa_svg__c" y={0.054} />
        <Use xlinkHref="#usa_svg__d" y={0.108} />
        <Use xlinkHref="#usa_svg__c" y={0.162} />
      </G>
      <G id="usa_svg__g">
        <Use xlinkHref="#usa_svg__e" y={-0.216} />
        <Use xlinkHref="#usa_svg__e" />
        <Use xlinkHref="#usa_svg__d" y={0.216} />
      </G>
      <Path
        id="usa_svg__a"
        fill="#FFF"
        d="M-.162 0 0-.5l.162.5z"
        transform="scale(.0616)"
      />
      <Path id="usa_svg__f" fill="#B22234" d="M0 0h1235v50H0z" />
    </Defs>
    <Path fill="#FFF" d="M0 0h1235v650H0z" />
    <Use xlinkHref="#usa_svg__f" />
    <Use xlinkHref="#usa_svg__f" y={100} />
    <Use xlinkHref="#usa_svg__f" y={200} />
    <Use xlinkHref="#usa_svg__f" y={300} />
    <Use xlinkHref="#usa_svg__f" y={400} />
    <Use xlinkHref="#usa_svg__f" y={500} />
    <Use xlinkHref="#usa_svg__f" y={600} />
    <Path fill="#3C3B6E" d="M0 0h494v350H0z" />
    <Use xlinkHref="#usa_svg__g" transform="matrix(650 0 0 650 247 175)" />
  </Svg>
);
export default SvgUsa;
