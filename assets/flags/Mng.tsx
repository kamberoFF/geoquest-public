import * as React from "react";
import Svg, { G, Path, Circle } from "react-native-svg";
import type { SvgProps } from "react-native-svg";
const SvgMng = (props: SvgProps) => (
  <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4800 2400" {...props}>
    <G fill="#f9cf02">
      <G transform="scale(5)">
        <Path fill="#c4272f" d="M0 0h960v480H0z" />
        <Path fill="#015197" d="M320 0h320v480H320z" />
        <Circle cx={160} cy={164} r={44} />
        <Circle cx={160} cy={144} r={48} fill="#c4272f" />
        <Circle cx={160} cy={152} r={32} />
        <Path d="M140 92a20 20 0 0 0 40 0c0-8-5-9-5-12s3-7-3-12c3 5-2 6-2 11s2 5 2 9a4 4 0 0 1-8 0c0-4 4-8 4-14s-1-8-4-13-8-9-4-13c-6 2-3 10-3 15s-4 8-4 14 3 7 3 11a4 4 0 0 1-8 0c0-4 2-4 2-9s-5-6-2-11c-6 5-3 9-3 12s-5 4-5 12M72 216v192h40V216Zm136 0v192h40V216Zm-88 32v16h80v-16Zm0 112v16h80v-16Zm0-144h80l-40 24Zm0 168h80l-40 24Z" />
      </G>
      <G stroke="#c4272f" strokeWidth={24}>
        <Circle cx={800} cy={1560} r={212} />
        <Path
          fill="none"
          d="M800 1348a106 106 0 0 1 0 212 106 106 0 0 0 0 212"
        />
      </G>
    </G>
    <G fill="#c4272f">
      <Circle cx={800} cy={1454} r={40} />
      <Circle cx={800} cy={1666} r={40} />
    </G>
  </Svg>
);
export default SvgMng;
