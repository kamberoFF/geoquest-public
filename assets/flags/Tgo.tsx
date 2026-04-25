import * as React from "react";
import Svg, { Path, G, Use } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgTgo = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 809 500"
    {...props}
  >
    <Path fill="#006a4e" d="M0 0h809v500H0z" />
    <Path fill="#ffce00" d="M0 100h809v100H0zM0 300h809v100H0z" />
    <Path fill="#d21034" d="M0 0h300v300H0z" />
    <G fill="#fff" transform="translate(150 150)">
      <G id="tgo_svg__b">
        <Path id="tgo_svg__a" d="M0-95V0h50" transform="rotate(18 0 -95)" />
        <Use xlinkHref="#tgo_svg__a" transform="scale(-1 1)" />
      </G>
      <Use xlinkHref="#tgo_svg__b" transform="rotate(72)" />
      <Use xlinkHref="#tgo_svg__b" transform="rotate(144)" />
      <Use xlinkHref="#tgo_svg__b" transform="rotate(216)" />
      <Use xlinkHref="#tgo_svg__b" transform="rotate(288)" />
    </G>
  </Svg>
);
export default SvgTgo;
