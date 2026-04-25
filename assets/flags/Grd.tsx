import * as React from "react";
import Svg, { Defs, G, Path, Use, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgGrd = (props: SvgProps) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    viewBox="0 0 500 300"
    {...props}
  >
    <Defs>
      <G id="grd_svg__d">
        <G id="grd_svg__b">
          <Path
            id="grd_svg__a"
            fill="#fcd116"
            d="M0-1v1h.5"
            transform="rotate(18 0 -1)"
          />
          <Use xlinkHref="#grd_svg__a" transform="scale(-1 1)" />
        </G>
        <Use xlinkHref="#grd_svg__b" transform="rotate(72)" />
        <Use xlinkHref="#grd_svg__b" transform="rotate(144)" />
        <Use xlinkHref="#grd_svg__b" transform="rotate(216)" />
        <Use xlinkHref="#grd_svg__b" transform="rotate(288)" />
      </G>
    </Defs>
    <Path fill="#ce1126" d="M0 0h500v300H0z" />
    <Path fill="#007a5e" d="M42 42h416v216H42z" />
    <Path fill="#fcd116" d="M42 42h416L42 258h416z" />
    <Circle cx={250} cy={150} r={36} fill="#ce1126" />
    <Use xlinkHref="#grd_svg__d" transform="matrix(33 0 0 33 250 150)" />
    <Use xlinkHref="#grd_svg__e" x={-100} />
    <Use
      xlinkHref="#grd_svg__d"
      id="grd_svg__e"
      transform="translate(250 21)scale(19.5)"
    />
    <Use xlinkHref="#grd_svg__e" x={100} />
    <Use xlinkHref="#grd_svg__e" x={-100} y={258} />
    <Use xlinkHref="#grd_svg__e" y={258} />
    <Use xlinkHref="#grd_svg__e" x={100} y={258} />
    <Path
      fill="#ce1126"
      d="M67.749 150.41c4.504 8.39 13.265 17.52 20.916 20.73.123-8.52-2.9-19.44-7.034-28.14z"
    />
    <Path
      fill="#fcd116"
      d="M60.112 121.63c6.529 13.61-16.933 46.08 22.156 53.69-4.822-6.58-7.931-17.44-6.755-26.16 8.201 3.12 16.83 12.25 20.317 19.23 10.23-37.15-26.24-34.89-35.718-46.76"
    />
  </Svg>
);
export default SvgGrd;
