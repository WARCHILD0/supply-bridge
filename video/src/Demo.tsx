import React from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const colors = {
  ink: "#272541",
  cream: "#fffef8",
  lime: "#f8ffd0",
  lavender: "#eef0ff",
  purple: "#7458d7",
  pink: "#ef4c9a",
  muted: "#5c5a70",
  border: "#d8d6e7",
};

function Fade({ children }: { children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, fps * 0.45, fps * 10.6, fps * 11.2], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const y = interpolate(frame, [0, fps * 0.45], [28, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity, transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
}

function Brand({ dark = false }: { dark?: boolean }) {
  return <div style={{ position: "absolute", top: 54, left: 72, color: dark ? colors.lime : colors.ink, fontSize: 18, fontWeight: 800, letterSpacing: 5 }}>SUPPLY BRIDGE</div>;
}

const card: React.CSSProperties = { background: colors.cream, border: `1px solid ${colors.border}`, borderRadius: 26, boxShadow: "0 22px 60px #2725411a" };

function Problem() {
  return <Fade><AbsoluteFill style={{ background: colors.lime, color: colors.ink, padding: "0 88px" }}>
    <Brand />
    <div style={{ marginTop: 195, fontFamily: "Georgia, serif", fontSize: 77, lineHeight: 1.12, letterSpacing: -3 }}>
      When one facility<br />has <span style={{ color: colors.purple }}>more</span>, another<br />should not have <span style={{ color: colors.pink }}>less.</span>
    </div>
    <div style={{ marginTop: 35, fontSize: 27, color: colors.muted }}>A shared network for essential care supplies.</div>
    <div style={{ position: "absolute", right: 85, top: 120, width: 235, height: 235, borderRadius: "50%", background: "#c8b9ff", opacity: 0.7 }} />
  </AbsoluteFill></Fade>;
}

function Need() {
  return <Fade><AbsoluteFill style={{ background: colors.cream, padding: "0 86px", color: colors.ink }}>
    <Brand />
    <div style={{ marginTop: 143, fontSize: 17, fontWeight: 800, letterSpacing: 4, color: colors.muted }}>OPEN NETWORK NEED</div>
    <div style={{ marginTop: 19, fontFamily: "Georgia, serif", fontSize: 58 }}>Lakeside Test Clinic needs help.</div>
    <div style={{ ...card, marginTop: 42, padding: "42px 45px", display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ width: 75, height: 75, display: "grid", placeItems: "center", borderRadius: 19, background: "#9ce1ff", fontSize: 37 }}>+</div>
      <div style={{ flex: 1 }}><div style={{ fontSize: 34, fontWeight: 800 }}>Paracetamol 500 mg</div><div style={{ marginTop: 12, color: colors.muted, fontSize: 23 }}>20 packs needed · by 15 December</div></div>
      <div style={{ background: colors.ink, color: colors.cream, padding: "19px 27px", borderRadius: 16, fontSize: 20, fontWeight: 800 }}>Fulfil request</div>
    </div>
    <div style={{ marginTop: 44, color: colors.muted, fontSize: 25 }}>A need becomes visible to nearby verified facilities.</div>
  </AbsoluteFill></Fade>;
}

function Fulfil() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 14, mass: 0.8 } });
  return <Fade><AbsoluteFill style={{ background: colors.lavender, padding: "0 86px", color: colors.ink }}>
    <Brand />
    <div style={{ marginTop: 140, fontSize: 17, fontWeight: 800, letterSpacing: 4, color: colors.muted }}>MATCHED INVENTORY</div>
    <div style={{ marginTop: 18, fontFamily: "Georgia, serif", fontSize: 57 }}>Harbour Test Pharmacy can respond.</div>
    <div style={{ ...card, position: "absolute", top: 285, left: 86, width: 650, padding: 38 }}>
      <div style={{ fontSize: 24, fontWeight: 800 }}>Available stock</div><div style={{ marginTop: 35, fontSize: 32, fontWeight: 800 }}>Paracetamol 500 mg</div><div style={{ marginTop: 10, fontSize: 21, color: colors.muted }}>Batch PAY-TEST-01 · 80 packs available</div><div style={{ marginTop: 34, paddingTop: 26, borderTop: `1px solid ${colors.border}`, fontSize: 20, color: colors.muted }}>20 packs offered to Lakeside Test Clinic</div>
    </div>
    <div style={{ position: "absolute", top: 355, right: 135, transform: `scale(${scale})`, background: colors.ink, borderRadius: 22, padding: "31px 35px", color: colors.cream, width: 250 }}><div style={{ fontSize: 16, color: colors.lime, fontWeight: 800 }}>SB-TRF-2048</div><div style={{ height: 68, marginTop: 22, background: colors.cream, backgroundImage: "repeating-linear-gradient(90deg, #272541 0 6px, transparent 6px 16px)" }} /><div style={{ marginTop: 20, fontSize: 15 }}>Branded, scannable handoff label</div></div>
  </AbsoluteFill></Fade>;
}

function Escrow() {
  const steps = ["Offer accepted", "Escrow funded", "Package dispatched", "Label scanned"];
  return <Fade><AbsoluteFill style={{ background: colors.cream, padding: "0 86px", color: colors.ink }}>
    <Brand />
    <div style={{ marginTop: 140, fontSize: 17, fontWeight: 800, letterSpacing: 4, color: colors.muted }}>SIMULATED ESCROW</div>
    <div style={{ marginTop: 18, fontFamily: "Georgia, serif", fontSize: 58 }}>Funds move only after receipt.</div>
    <div style={{ ...card, marginTop: 48, padding: "70px 48px", display: "flex", justifyContent: "space-between", position: "relative" }}>
      <div style={{ position: "absolute", left: 120, right: 120, top: 102, height: 5, background: colors.border }} />
      {steps.map((step, index) => <div key={step} style={{ zIndex: 1, width: 190, textAlign: "center" }}><div style={{ margin: "auto", width: 60, height: 60, borderRadius: "50%", display: "grid", placeItems: "center", background: index === 3 ? colors.pink : colors.purple, color: colors.cream, fontWeight: 800, fontSize: 25 }}>{index + 1}</div><div style={{ marginTop: 19, fontSize: 19, fontWeight: 800 }}>{step}</div></div>)}
    </div>
    <div style={{ marginTop: 43, fontSize: 24, color: colors.muted }}>Saved-card payment → protected handoff → receipt confirmation → release.</div>
  </AbsoluteFill></Fade>;
}

function Receipt() {
  return <Fade><AbsoluteFill style={{ background: colors.lavender, color: colors.ink, padding: "0 86px" }}>
    <Brand />
    <div style={{ marginTop: 140, fontSize: 17, fontWeight: 800, letterSpacing: 4, color: colors.muted }}>DELIVERY PROOF</div>
    <div style={{ marginTop: 18, fontFamily: "Georgia, serif", fontSize: 58 }}>Scan, confirm, release.</div>
    <div style={{ ...card, marginTop: 38, height: 340, overflow: "hidden", display: "flex" }}><Img src={staticFile("proof/delivery-scan-preview.png")} style={{ width: "54%", objectFit: "cover" }} /><div style={{ padding: "48px 42px" }}><div style={{ fontSize: 21, fontWeight: 800, letterSpacing: 3, color: colors.muted }}>LABEL SCANNED</div><div style={{ marginTop: 28, fontSize: 36, fontWeight: 800 }}>Receipt confirmed</div><div style={{ marginTop: 18, fontSize: 22, color: colors.muted, lineHeight: 1.5 }}>Inventory updates and simulated escrow releases to the holder.</div><div style={{ marginTop: 26, display: "inline-block", padding: "15px 21px", background: "#a7ead1", borderRadius: 14, fontWeight: 800 }}>Escrow released ✓</div></div></div>
  </AbsoluteFill></Fade>;
}

function Impact() {
  return <Fade><AbsoluteFill style={{ background: colors.ink, color: colors.cream, padding: "0 88px" }}>
    <Brand dark />
    <div style={{ marginTop: 202, fontFamily: "Georgia, serif", fontSize: 73, lineHeight: 1.18 }}>Less expiry waste.<br />Faster care.<br />Every handoff <span style={{ color: colors.lime }}>accountable.</span></div>
    <div style={{ marginTop: 42, fontSize: 26, color: colors.lime }}>A trusted supply network for the facilities already caring for Lagos.</div>
  </AbsoluteFill></Fade>;
}

export const SupplyBridgeDemo: React.FC = () => <AbsoluteFill>
  <Sequence from={0} durationInFrames={264}><Problem /></Sequence>
  <Sequence from={264} durationInFrames={264}><Need /></Sequence>
  <Sequence from={528} durationInFrames={264}><Fulfil /></Sequence>
  <Sequence from={792} durationInFrames={264}><Escrow /></Sequence>
  <Sequence from={1056} durationInFrames={264}><Receipt /></Sequence>
  <Sequence from={1320} durationInFrames={264}><Impact /></Sequence>
</AbsoluteFill>;
