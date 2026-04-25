import * as React from "react";
import Svg, { Path } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgJor = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" {...props}>
    <Path d="M0 0h1200v600H0z" />
    <Path
      d="M0 200h1200v200H0z"
      style={{
        fill: "#fff",
      }}
    />
    <Path
      d="M0 400h1200v200H0z"
      style={{
        fill: "#007a3d",
      }}
    />
    <Path
      d="M600 300 0 600V0z"
      style={{
        fill: "#ce1126",
      }}
    />
    <Path
      d="m225.411 310.363-25.568 2.387 3.369 25.539-17.801-18.566-17.802 18.566 3.37-25.539-25.569-2.387 22.004-13.28-14.082-21.544 24.07 8.979 8.009-24.477 8.009 24.477 24.069-8.979-14.082 21.544z"
      style={{
        fill: "#fff",
      }}
    />
  </Svg>
);
export default SvgJor;
