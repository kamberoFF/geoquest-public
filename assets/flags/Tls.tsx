import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTls = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-3 -6 24 12"
    {...props}
  >
    <Path fill="#dc241f" d="M21 6V-6H-3V6z" />
    <Path fill="#ffc726" d="M-3-6V6L9 0z" />
    <Path d="M-3-6V6l8-6z" />
    <G transform="rotate(-26.565)">
      <G id="tls_svg__c">
        <G id="tls_svg__b">
          <Path
            id="tls_svg__a"
            fill="#fff"
            d="M0-2.1V0h1z"
            transform="rotate(18 0 -2.1)"
          />
          <Use xlinkHref="#tls_svg__a" transform="scale(-1 1)" />
        </G>
        <Use xlinkHref="#tls_svg__b" transform="rotate(72)" />
      </G>
      <Use xlinkHref="#tls_svg__b" transform="rotate(-72)" />
      <Use xlinkHref="#tls_svg__c" transform="rotate(144)" />
    </G>
  </Svg>
);
export default SvgTls;
