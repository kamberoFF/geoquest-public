import * as React from "react";
import Svg, { Use, Path, G, Circle } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: desc */
import type { SvgProps } from "react-native-svg";
const SvgNpl = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="-17.582 -4.664 71.571 87.246"
    {...props}
  >
    <Use xlinkHref="#npl_svg__a" stroke="#003893" strokeWidth={5.165} />
    <Path
      id="npl_svg__a"
      fill="#DC143C"
      d="M-15 37.574h60L-15 0v80h60l-60-60z"
    />
    <G fill="#fff">
      <Path d="M-11.95 23.483a12.84 12.84 0 0 0 23.9 0 11.95 11.95 0 0 1-23.9 0" />
      <G transform="translate(0 29.045)scale(5.56106)">
        <Circle r={1} />
        <G id="npl_svg__e">
          <G id="npl_svg__d">
            <Path
              id="npl_svg__c"
              d="M.195-.98 0-1.39l-.195.408"
              transform="rotate(11.25)"
            />
            <Use xlinkHref="#npl_svg__c" transform="rotate(22.5)" />
            <Use xlinkHref="#npl_svg__c" transform="rotate(45)" />
          </G>
          <Use xlinkHref="#npl_svg__d" transform="rotate(67.5)" />
        </G>
        <Use xlinkHref="#npl_svg__e" transform="scale(-1 1)" />
      </G>
      <G transform="matrix(8.1434 0 0 8.1434 0 58.787)">
        <Circle r={1} />
        <G id="npl_svg__h">
          <G id="npl_svg__g">
            <Path id="npl_svg__f" d="M.259.966 0 1.576l-.259-.61" />
            <Use xlinkHref="#npl_svg__f" transform="rotate(180)" />
          </G>
          <Use xlinkHref="#npl_svg__g" transform="rotate(90)" />
        </G>
        <Use xlinkHref="#npl_svg__h" transform="rotate(30)" />
        <Use xlinkHref="#npl_svg__h" transform="rotate(60)" />
      </G>
    </G>
  </Svg>
);
export default SvgNpl;
