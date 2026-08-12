import React from "react";
import { Composition } from "remotion";
import { Stack } from "./Stack";

// 1080x1350 er samme 4:5 som stillbildene, sa video og bilde kan ligge i samme
// annonsesett uten at Meta beskjaerer noe.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 184 bilder er 6,1 s. Sporsmalet kostet ett slag ekstra, sa kaoset ble
          strammet fra 78 til 70 bilder for a betale for det: filmen ble bare
          ett sekund lengre, ikke to. */}
      <Composition
        id="Stack"
        component={Stack}
        durationInFrames={184}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{ langVariant: false, lys: true }}
      />
      <Composition
        id="StackLang"
        component={Stack}
        durationInFrames={228}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{ langVariant: true, lys: true }}
      />
      {/* Den bla beholdes, sa de to temaene kan stilles mot hverandre i samme
          annonsesett uten at noe annet enn fargene varierer. */}
      <Composition
        id="StackBla"
        component={Stack}
        durationInFrames={184}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{ langVariant: false, lys: false }}
      />
    </>
  );
};
