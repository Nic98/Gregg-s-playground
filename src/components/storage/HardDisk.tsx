// oxlint-disable jsx-a11y/prefer-tag-over-role -- Inline SVG provides dynamic diagrams and pointer coordinates.
import { useId, type PointerEvent } from 'react';
import type { StorageFrame } from '../../lib/storageLab';
import {
  spindle,
  pivot,
  armLength,
  outerEdge,
  sectorWidth,
  radians,
  sectors,
  trackRadius,
  sectorCentre,
  headPosition,
  diskAngle,
  trackWidth,
} from '../../lib/diskGeometry';
import './hard-disk.css';

function DiskMaterials({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}frame`} x2="0.5" y2="1">
        <stop stopColor="#a1aaa9" />
        <stop offset=".13" stopColor="#434d51" />
        <stop offset=".56" stopColor="#20292b" />
        <stop offset="1" stopColor="#656e70" />
      </linearGradient>
      <linearGradient id={`${id}steel`} x1="0" y1="0" x2=".15" y2="1">
        <stop stopColor="#f0f6f8" />
        <stop offset=".23" stopColor="#a2adb2" />
        <stop offset=".42" stopColor="#d9e1e4" />
        <stop offset=".82" stopColor="#8a959f" />
        <stop offset="1" stopColor="#4d585e" />
      </linearGradient>
      <linearGradient id={`${id}platter`} x1=".1" y1="0" x2=".85" y2="1">
        <stop stopColor="#272f37" />
        <stop offset=".16" stopColor="#586670" />
        <stop offset=".36" stopColor="#333d47" />
        <stop offset=".5" stopColor="#717e85" />
        <stop offset=".62" stopColor="#465159" />
        <stop offset=".81" stopColor="#222c35" />
        <stop offset="1" stopColor="#626e76" />
      </linearGradient>
      <linearGradient id={`${id}glint`}>
        <stop stopColor="#e6f5ff" stopOpacity="0" />
        <stop offset=".45" stopColor="#e6f5ff" stopOpacity=".3" />
        <stop offset="1" stopColor="#e6f5ff" stopOpacity="0" />
      </linearGradient>
      <g id={`${id}screw`}>
        <circle r="7.5" fill="#101517" stroke="#626e72" />
        <circle r="5.5" fill={`url(#${id}steel)`} />
        <path d="M-2.7 0 0-2.7 2.7 0 0 2.7Z" fill="#202627" />
      </g>
    </defs>
  );
}

function Chassis({ id }: { id: string }) {
  return (
    <g>
      <rect x="115" y="11" width="490" height="348" rx="26" fill="#090e0f" />
      <rect
        x="115"
        y="8"
        width="490"
        height="348"
        rx="26"
        fill={`url(#${id}frame)`}
        stroke="#909b9f"
      />
      <rect
        x="120"
        y="13"
        width="480"
        height="338"
        rx="23"
        fill="#20272a"
        stroke="#121518"
        strokeWidth="3"
      />
      <path
        d="M300 16H552L596 60V309L556 347H306Z"
        fill="#131a1c"
        stroke="#3e484c"
        strokeWidth="2"
      />
      <path
        d="M400 18H541L573 49V120Q573 136 557 136H505L463 102 436 51Z"
        fill="#222c30"
        stroke="#354045"
        strokeWidth="2"
      />
      <path
        d="M471 306H557L572 291V312L551 334H405L429 309Z"
        fill="#2f393d"
        stroke="#414b4e"
      />
      <path
        d="M482 226C448 256 530 274 490 318H444"
        fill="none"
        stroke="#7b4325"
        strokeWidth="18"
      />
      <path
        d="M482 226C448 256 530 274 490 318H444"
        fill="none"
        stroke="#d79859"
        strokeWidth="10"
        strokeDasharray="1 1.5"
      />
      <rect
        x="418"
        y="307"
        width="38"
        height="21"
        rx="3"
        fill="#151c1f"
        stroke="#647074"
      />
      <path
        d="M425 312V323M431 312V323M437 312V323M443 312V323M449 312V323"
        stroke="#e7b678"
        strokeWidth="3"
      />
      {[
        [137, 31],
        [137, 332],
        [582, 31],
        [582, 332],
        [534, 315],
      ].map(([x, y]) => (
        <use key={`${x}-${y}`} href={`#${id}screw`} x={x} y={y} />
      ))}
      <circle
        cx={spindle.x}
        cy={spindle.y}
        r="166"
        fill="#0b0f11"
        stroke="#626b6d"
        strokeWidth="2"
      />
    </g>
  );
}

function Platter({
  id,
  frame,
  angle,
}: {
  id: string;
  frame: StorageFrame;
  angle: number;
}) {
  const r = trackRadius(frame.track);
  function select(event: PointerEvent<SVGCircleElement>) {
    if (!frame.canSelect || event.button !== 0) return;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    // Undo both the responsive viewport scale and the platter rotation.
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    const track = Math.floor((outerEdge - Math.hypot(x, y)) / trackWidth) + 1;
    const degrees = Math.atan2(y, x) / radians + sectorWidth / 2;
    const sector = Math.floor(((degrees + 360) % 360) / sectorWidth) + 1;
    if (track >= 1 && track <= 5) frame.selectTarget(track, sector);
  }

  return (
    <g transform={`translate(${spindle.x} ${spindle.y})`}>
      <circle
        r="159"
        fill={`url(#${id}platter)`}
        stroke={`url(#${id}steel)`}
        strokeWidth="4"
      />
      {[33, 125, 213, 305].map((a) => (
        <path
          key={a}
          d="M0 0 -44 -152A158 158 0 0 1 44 -152Z"
          fill={`url(#${id}glint)`}
          transform={`rotate(${a})`}
        />
      ))}
      <circle r="152" stroke="#171f26" strokeWidth="12" fill="none" />
      {[49, 69, 89, 109, 129, 149].map((radius) => (
        <circle
          key={radius}
          r={radius}
          stroke="#d7e2e6"
          strokeOpacity=".62"
          fill="none"
        />
      ))}
      <circle
        r={r}
        fill="none"
        stroke="#b9f24c"
        strokeWidth="17"
        strokeOpacity=".3"
      />
      <circle r={r} fill="none" stroke="#b9f24c" strokeWidth="2.5" />
      <g transform={`rotate(${angle})`}>
        {sectors.map((a) => (
          <g key={a} transform={`rotate(${a - sectorWidth / 2})`}>
            <path
              d="M49 0H157"
              stroke="#d9e0e3"
              strokeOpacity=".65"
              strokeWidth="1.2"
            />
            <path d="M152 0H157" stroke="#f2f4f4" strokeWidth="2.5" />
          </g>
        ))}
        <circle
          r="154"
          fill="none"
          stroke="#bcc6cc"
          strokeDasharray="1 4"
          strokeWidth="3"
        />
        <g transform={`rotate(${sectorCentre(frame.sector)})`}>
          <path
            d="M47.33 -12.68L143.92 -38.56A149 149 0 0 1 143.92 38.56L47.33 12.68A49 49 0 0 0 47.33 -12.68Z"
            fill="#a292ff"
            fillOpacity=".62"
            stroke="#e0daff"
            strokeWidth="1.8"
          />
          <path
            d="M148.76 -39.86A154 154 0 0 1 148.76 39.86"
            stroke="#b7a9ff"
            strokeWidth="7"
            fill="none"
          />
          <circle
            r={r}
            stroke="#b9f24c"
            fill="none"
            strokeWidth="17"
            strokeDasharray={`${27 * radians * r} ${333 * radians * r}`}
            transform="rotate(-13.5)"
          />
          {Array.from(frame.bits, (bit, index) => (
            <circle
              key={index}
              cx={r}
              r="2.6"
              transform={`rotate(${9 - index * 6})`}
              stroke="#18231a"
              strokeWidth="1.1"
              fill={bit === '1' ? '#18231a' : bit === '0' ? '#fff' : 'none'}
            />
          ))}
        </g>
        <circle r="41" fill="#172024" stroke="#c7d0d6" strokeWidth="2" />
        <circle
          r="36"
          fill={`url(#${id}steel)`}
          stroke="#556168"
          strokeWidth="2"
        />
        {sectors
          .filter((a) => a % 60 === 0)
          .map((a) => (
            <use
              key={a}
              href={`#${id}screw`}
              transform={`rotate(${a}) translate(27 0) scale(.72)`}
            />
          ))}
        <circle r="17" fill="#354049" stroke="#e2e7eb" strokeWidth="2" />
        <circle
          r="12"
          fill={`url(#${id}steel)`}
          stroke="#76828b"
          strokeWidth="2"
        />
        <circle r="6" fill="#252d33" />
        <circle
          r="99"
          fill="none"
          stroke="transparent"
          strokeWidth="100"
          pointerEvents={frame.canSelect ? 'stroke' : 'none'}
          cursor="crosshair"
          onPointerUp={select}
        />
      </g>
    </g>
  );
}

function Arm({
  id,
  tilt,
  active,
}: {
  id: string;
  tilt: number;
  active: boolean;
}) {
  return (
    <g
      transform={`translate(${pivot.x} ${pivot.y}) rotate(${tilt})`}
      pointerEvents="none"
    >
      <path
        d="M-216 0L-26 -24L64 -43Q89 0 64 43L-26 24Z"
        fill="#05090b"
        opacity=".5"
        transform="translate(4 5)"
      />
      <path
        d="M0 -17L67 -43Q91 0 67 43L0 17Z"
        fill={`url(#${id}frame)`}
        stroke="#9aa5aa"
        strokeWidth="2"
      />
      <path
        d="M14 -11L60 -32Q77 0 60 32L14 11Z"
        fill="#232c32"
        stroke="#b87941"
        strokeWidth="9"
        strokeLinejoin="round"
      />
      <path
        d="M14 -11L60 -32Q77 0 60 32L14 11Z"
        fill="none"
        stroke="#e4ad67"
        strokeWidth="1.2"
      />
      <path
        d="M-223 -4L-148 -11H-106V11H-148L-223 4Z"
        fill={`url(#${id}steel)`}
        stroke="#17232c"
        strokeWidth="1.7"
      />
      <path
        d="M-175 -12L-3 -30L18 -19V19L-3 30L-175 12Z"
        fill={`url(#${id}steel)`}
        stroke="#27333b"
        strokeWidth="1.5"
      />
      <path
        d="M-208 5L-175 9L-22 25"
        fill="none"
        stroke="#d99553"
        strokeWidth="3"
      />
      <path
        d="M-152 0L-49 -14L-49 14Z"
        fill="#172024"
        stroke="#687780"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M-171 -10L-11 -27" stroke="#f3fafb" strokeWidth="2" />
      <circle r="27" fill="#182023" stroke="#909ea8" strokeWidth="3" />
      <circle
        r="21"
        fill={`url(#${id}steel)`}
        stroke="#48545b"
        strokeWidth="2"
      />
      <circle r="13" fill="#28333a" stroke="#556168" strokeWidth="2" />
      <use href={`#${id}screw`} transform="scale(1.4)" />
      <rect
        x="-225"
        y="-7"
        width="16"
        height="14"
        rx="2"
        fill="#2c2e2c"
        stroke="#a0a7aa"
      />
      {active && (
        <circle
          cx={-armLength}
          r="14"
          fill="#ff7048"
          fillOpacity=".24"
          stroke="#ff7048"
          strokeWidth="2"
        />
      )}
      <circle
        cx={-armLength}
        r="6.3"
        fill="#ff7048"
        stroke="#fff4ed"
        strokeWidth="1.8"
      />
    </g>
  );
}

export function HardDisk({ frame }: { frame: StorageFrame }) {
  const id = useId();
  const progress =
    frame.phase === 'ready' ? 0 : frame.phase === 'seek' ? frame.progress : 1;
  const eased = progress * progress * (3 - 2 * progress);
  const head = headPosition(
    frame.fromTrack + (frame.track - frame.fromTrack) * eased,
  );
  const armX = head.x + (pivot.x - head.x) * 0.58;
  const armY = head.y + (pivot.y - head.y) * 0.58;

  return (
    <svg
      viewBox="0 0 720 366"
      className="hdd-diagram"
      width="100%"
      height="100%"
      role="img"
      aria-label={`Hard disk drive. Target track ${frame.track}, sector ${frame.sector}. The arm pivots across the spinning magnetic platter.`}
    >
      <DiskMaterials id={id} />
      <Chassis id={id} />
      <Platter id={id} angle={diskAngle(frame)} frame={frame} />
      <Arm id={id} tilt={head.tilt} active={frame.phase === 'transfer'} />
      <g
        pointerEvents="none"
        strokeWidth="1.7"
        strokeLinejoin="round"
        fill="none"
      >
        <path stroke="#e6e9eb" d="M11 81H171" />
        <circle cx="171" cy="81" r="3.5" fill="#fff" />
        <path
          stroke="#b9f24c"
          d={`M11 183H${spindle.x - trackRadius(frame.track)}`}
        />
        <circle
          cx={spindle.x - trackRadius(frame.track)}
          cy="183"
          r="4.8"
          fill="#b9f24c"
          stroke="#223010"
        />
        <path
          d="M15 286L94 266A81 81 0 0 1 94 306Z"
          fill="#a292ff"
          fillOpacity=".62"
          stroke="#e0daff"
        />
        <path d="M66 273A52 52 0 0 1 66 299" stroke="#b9f24c" strokeWidth="7" />
        <path
          d={`M709 75H470L${head.x + 32} ${head.y - 21}L${head.x + 5} ${head.y - 4}`}
          stroke="#ff9d80"
        />
        <path
          d={`M709 162H551L${armX + 30} ${armY - 26}L${armX} ${armY}`}
          stroke="#f2f5f1"
        />
        <circle cx={armX} cy={armY} r="3.8" fill="#fff" stroke="#334040" />
      </g>
      <g pointerEvents="none" fontWeight="750" fill="#eef2ed">
        <text x="11" y="70">
          Platter
        </text>
        <text x="11" y="171" fill="#b9f24c">
          Track {frame.track}
        </text>
        <text x="11" y="251" fill="#d1c7ff">
          Sector {frame.sector}
        </text>
        <text textAnchor="end" x="709" y="43" fill="#ffa489">
          Read/write
          <tspan x="709" dy="1.15em">
            head
          </tspan>
        </text>
        <text textAnchor="end" x="709" y="129">
          Actuator
          <tspan x="709" dy="1.15em">
            arm
          </tspan>
        </text>
      </g>
    </svg>
  );
}

export function MagneticDetail({ frame }: { frame: StorageFrame }) {
  const active = frame.phase === 'transfer';
  const index = Math.min(3, Math.floor(frame.transfer * 4));
  const writing = frame.operation === 'write';
  const field = writing ? '#c74e29' : '#6554cb';
  // The close-up is relative to the track, so the head passes over each dot.
  const local = frame.transfer * 4;
  const position = Math.max(0, Math.min(3, local - 0.5));
  const x = 52 + position * 82;
  return (
    <svg
      viewBox="0 0 350 185"
      width="100%"
      height="100%"
      role="img"
      aria-label={`Electromagnet and four magnetic dots. Stored bits: ${frame.bits}.`}
      fill="#172017"
      textAnchor="middle"
      fontWeight="750"
      fontSize="15"
    >
      <text x="175" y="16">
        Electromagnet
      </text>
      <path
        d={`M175 21H${x}V33`}
        fill="none"
        stroke="#535e57"
        strokeWidth="1.5"
      />
      <rect
        x="7"
        y="85"
        width="336"
        height="72"
        rx="13"
        fill="#e8ede5"
        stroke="#b7c0b5"
      />
      {Array.from(frame.bits, (bit, i) => {
        const stored = bit === '0' || bit === '1';
        const here = active && i === index;
        return (
          <g key={i} transform={`translate(${52 + i * 82} 0)`}>
            {here && (
              <rect
                x="-36"
                y="87"
                width="72"
                height="68"
                rx="10"
                fill="white"
                stroke={field}
                strokeWidth="2"
              />
            )}
            <circle
              cy="111"
              r="18"
              fill={stored ? (bit === '1' ? '#b9f24c' : '#42398d') : '#f8faf8'}
              stroke={stored ? '#29392d' : '#78827a'}
              strokeWidth="1.5"
              strokeDasharray={stored ? undefined : '3 3'}
            />
            {stored && (
              <path
                d="M-10 0H10L3 -7M10 0L3 7"
                transform={`translate(0 111) rotate(${bit === '1' ? 0 : 180})`}
                fill="none"
                stroke={bit === '1' ? '#202819' : 'white'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <text y="149" fontSize="19" fontFamily="ui-monospace, monospace">
              {bit}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${x} 0)`}>
        <path
          d="M-19 70V43Q-19 38 -14 38H14Q19 38 19 43V70"
          stroke="#283436"
          strokeWidth="14"
          fill="none"
        />
        <path
          d="M-19 69V43Q-19 38 -14 38H14Q19 38 19 43V69"
          stroke="#657579"
          strokeWidth="7"
          fill="none"
        />
        {[-12, -6, 0, 6, 12].map((offset) => (
          <path
            key={offset}
            d={`M${offset - 1} 27l2 22`}
            stroke={active && writing ? '#ed6338' : '#bc733e'}
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}
        <path
          d="M-28 70H-10M10 70H28"
          stroke={active ? field : '#283436'}
          strokeWidth="5"
        />
        {active &&
          [12, 19, 26].map((r) => (
            <path
              key={r}
              d={`M${-r} 74q${r} ${r * 1.5} ${r * 2} 0`}
              stroke={field}
              strokeWidth="2.1"
              fill="none"
              strokeDasharray={writing ? undefined : '4 3'}
            />
          ))}
      </g>
      <text x="175" y="177">
        Magnetic dots
      </text>
    </svg>
  );
}
