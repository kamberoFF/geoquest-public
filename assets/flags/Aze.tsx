import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgAze = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600" {...props}>
    <Path
      d="M0 0h1200v600H0z"
      style={{
        fill: "#0098c3",
      }}
    />
    <Path
      d="M0 200h1200v200H0z"
      style={{
        fill: "#e00034",
      }}
    />
    <Path
      d="M0 400h1200v200H0z"
      style={{
        fill: "#00ae65",
      }}
    />
    <Circle cx={581} cy={300} r={90} fill="#fff" />
    <Circle cx={600} cy={300} r={75} fill="#e00034" />
    <Path
      d="m716.38 335.33-25.797-12.24-9.548 26.91-9.586-26.896-25.78 12.276 12.24-25.797L631 300.035l26.896-9.586-12.276-25.78 25.797 12.24L680.965 250l9.586 26.896 25.78-12.276-12.24 25.797L731 299.965l-26.896 9.586z"
      style={{
        fill: "#fff",
      }}
    />
  </Svg>
);
export default SvgAze;
