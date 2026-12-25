import "../../styles/cosmic-background.css";

const STAR_POINTS = [
  { x: "6%", y: "10%", dx: "5px", dy: "-3px", duration: "17s", delay: "-3s", opacity: 0.72 },
  { x: "13%", y: "38%", dx: "-4px", dy: "4px", duration: "21s", delay: "-8s", opacity: 0.62 },
  { x: "20%", y: "78%", dx: "6px", dy: "-4px", duration: "19s", delay: "-5s", opacity: 0.68 },
  { x: "28%", y: "19%", dx: "-5px", dy: "3px", duration: "16s", delay: "-11s", opacity: 0.78 },
  { x: "34%", y: "55%", dx: "4px", dy: "-5px", duration: "22s", delay: "-6s", opacity: 0.64 },
  { x: "42%", y: "89%", dx: "-5px", dy: "-3px", duration: "18s", delay: "-2s", opacity: 0.7 },
  { x: "49%", y: "29%", dx: "5px", dy: "4px", duration: "20s", delay: "-13s", opacity: 0.66 },
  { x: "56%", y: "68%", dx: "-4px", dy: "-4px", duration: "15s", delay: "-7s", opacity: 0.76 },
  { x: "63%", y: "12%", dx: "6px", dy: "3px", duration: "23s", delay: "-9s", opacity: 0.64 },
  { x: "70%", y: "44%", dx: "-5px", dy: "5px", duration: "18s", delay: "-4s", opacity: 0.72 },
  { x: "77%", y: "83%", dx: "4px", dy: "-4px", duration: "21s", delay: "-15s", opacity: 0.66 },
  { x: "84%", y: "23%", dx: "-4px", dy: "3px", duration: "16s", delay: "-10s", opacity: 0.75 },
  { x: "92%", y: "59%", dx: "5px", dy: "-5px", duration: "19s", delay: "-12s", opacity: 0.68 },
  { x: "96%", y: "91%", dx: "-5px", dy: "-3px", duration: "22s", delay: "-1s", opacity: 0.62 },
  { x: "4%", y: "65%", dx: "4px", dy: "4px", duration: "20s", delay: "-14s", opacity: 0.65 },
  { x: "24%", y: "94%", dx: "-3px", dy: "-5px", duration: "17s", delay: "-9s", opacity: 0.7 },
  { x: "38%", y: "7%", dx: "5px", dy: "4px", duration: "24s", delay: "-16s", opacity: 0.64 },
  { x: "53%", y: "47%", dx: "-5px", dy: "-3px", duration: "18s", delay: "-6s", opacity: 0.74 },
  { x: "68%", y: "94%", dx: "4px", dy: "-4px", duration: "21s", delay: "-3s", opacity: 0.66 },
  { x: "89%", y: "7%", dx: "-4px", dy: "5px", duration: "16s", delay: "-12s", opacity: 0.72 },
];

export default function CosmicBackdrop() {
  return (
    <div className="ca-cosmic-backdrop" aria-hidden="true">
      <span className="ca-cosmic-glow" />

      <div className="ca-cosmic-star-field">
        {STAR_POINTS.map((star, index) => (
          <span
            key={index}
            className="ca-cosmic-star"
            style={{
              "--star-x": star.x,
              "--star-y": star.y,
              "--star-dx": star.dx,
              "--star-dy": star.dy,
              "--star-duration": star.duration,
              "--star-delay": star.delay,
              "--star-opacity": star.opacity,
            }}
          />
        ))}
      </div>

      <span className="ca-cosmic-wave ca-cosmic-wave--one" />
      <span className="ca-cosmic-wave ca-cosmic-wave--two" />
      <span className="ca-cosmic-wave ca-cosmic-wave--three" />
    </div>
  );
}
