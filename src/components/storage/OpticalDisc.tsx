// oxlint-disable jsx-a11y/prefer-tag-over-role -- These images are drawn from the current storage frame.
import { useId } from 'react';
import type { StorageFrame } from '../../lib/storageLab';

type OpticalProps = { frame: StorageFrame };

// One continuous groove. One turn per sample exaggerates the radial motion so
// it is visible on a projector. The rotating groove and pickup share a radius.
const radius = (turn: number) => 46 + 16 * turn;
const spiral = Array.from({ length: 7 * 96 + 1 }, (_, index) => {
  const turn = index / 96;
  const angle = turn * 2 * Math.PI;
  const x = radius(turn) * Math.cos(angle);
  const y = radius(turn) * Math.sin(angle);
  return `${index ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
}).join('');

function laserState(frame: StorageFrame) {
  const reading = frame.operation === 'read';
  const active = frame.phase === 'transfer';
  const index = Math.min(3, Math.floor(frame.transfer * 4));
  const pit = frame.marks[index];
  return { reading, active, pit, emitting: active && (reading || pit) };
}

export function OpticalDisc({ frame }: OpticalProps) {
  const uid = useId();
  const paint = (name: string) => `url(#${uid}-${name})`;
  const { reading, emitting } = laserState(frame);
  const seek =
    frame.phase === 'ready' ? 0 : frame.phase === 'seek' ? frame.progress : 1;
  const turns = seek * seek + frame.transfer * 4;
  const spot = 295 + radius(1 + frame.transfer * 4 + 4 * (1 - seek) ** 2);
  const head = spot + 41;
  const beam = reading ? '#ff885a' : '#ff5835';
  return (
    <svg
      viewBox="0 0 720 366"
      width="100%"
      height="100%"
      role="img"
      aria-label="The optical disc spins as a laser head moves across its single spiral track."
      fontSize="20"
      fontWeight="750"
    >
      <defs>
        <linearGradient id={`${uid}-metal`} x2="0" y2="1">
          <stop stopColor="#fafdf6" />
          <stop offset=".27" stopColor="#b8c0bf" />
          <stop offset=".66" stopColor="#647073" />
          <stop offset="1" stopColor="#ccd4d2" />
        </linearGradient>
        <linearGradient id={`${uid}-silver`} x1="0" y1=".2" x2="1" y2=".85">
          <stop stopColor="#8697ad" />
          <stop offset=".22" stopColor="#e3ede5" />
          <stop offset=".5" stopColor="#a2adb5" />
          <stop offset=".72" stopColor="#eef0fc" />
          <stop offset="1" stopColor="#808c93" />
        </linearGradient>
        <linearGradient id={`${uid}-spectrum`}>
          <stop stopColor="#e8e5fc" stopOpacity="0" />
          <stop offset=".2" stopColor="#ac97ff" />
          <stop offset=".38" stopColor="#61dfff" />
          <stop offset=".51" stopColor="#b0ffc4" />
          <stop offset=".63" stopColor="#fff694" />
          <stop offset=".8" stopColor="#ffa9ae" />
          <stop offset="1" stopColor="#e8e5fc" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-spot`}>
          <stop stopColor="#fff" />
          <stop offset=".24" stopColor={beam} />
          <stop offset="1" stopColor="#f23b1c" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-face`}>
          <circle r="163" />
        </clipPath>
      </defs>
      <g transform="translate(295 183)">
        <circle cy="5" r="167" fill="#080b09" />
        <circle
          r="166"
          fill={paint('silver')}
          stroke="#e6e9e6"
          strokeWidth="2"
        />
        <g clipPath={paint('face')}>
          {[28, 126, 208, 306].map((rotation, index) => (
            <g key={rotation} transform={`rotate(${rotation})`}>
              <path
                d="M0 0 -88 -170 H88 Z"
                fill={paint('spectrum')}
                opacity={index % 2 ? '.42' : '.83'}
              />
              <path d="M0 0 -104 -170 H-80 Z" fill="white" opacity=".45" />
            </g>
          ))}
        </g>
        <g transform={`rotate(${-turns * 360})`}>
          <path
            d={spiral}
            fill="none"
            stroke="white"
            strokeWidth="4"
            opacity=".78"
          />
          <path d={spiral} fill="none" stroke="#37443f" strokeWidth="2" />
          <circle
            r="161"
            fill="none"
            stroke="#4d5d61"
            strokeDasharray="1 5"
            strokeWidth="3"
          />
          <path d="M-10 -165 H10 L0 -153 Z" fill="#151c1c" />
          <circle r="42" fill="#a6afb2" stroke="#f3f4f0" strokeWidth="2" />
          <circle
            r="36"
            fill={paint('metal')}
            stroke="#586064"
            strokeWidth="2"
          />
          <circle r="24" fill="#262e2d" stroke="#e7e8e1" strokeWidth="2" />
          <circle r="14" fill="#0e1212" stroke="#515754" />
          <circle cy="-30" r="3.5" fill="#17241b" />
        </g>
      </g>
      <g fill="none" stroke="#b9f24c" strokeWidth="3" strokeLinecap="round">
        <path d="M115 106 A196 196 0 0 0 115 260" />
        <path d="m101 253 14 7 5 -15" />
      </g>
      <text x="22" y="190" fill="#b9f24c">
        Spin
      </text>

      {/* A carriage on two guide rails moves the lens radially. */}
      <rect x="444" y="157" width="165" height="53" rx="6" fill="#0c1011" />
      {[158, 197].map((y) => (
        <rect
          key={y}
          x="444"
          y={y}
          width="169"
          height="11"
          rx="4"
          fill={paint('metal')}
        />
      ))}
      <path
        d="M450 183 H606"
        stroke="#576058"
        strokeWidth="10"
        strokeDasharray="2 3"
      />
      <rect
        x="598"
        y="148"
        width="25"
        height="70"
        rx="6"
        fill="#424d4a"
        stroke="#8e9997"
      />
      {[160, 206].map((y) => (
        <circle key={y} cx="610" cy={y} r="4" fill="#141b18" />
      ))}
      <g transform={`translate(${head} 183)`}>
        <rect
          x="13"
          y="-35"
          width="89"
          height="70"
          rx="8"
          fill="#202722"
          stroke="#99a4a0"
          strokeWidth="2"
        />
        <rect x="26" y="-28" width="68" height="56" rx="4" fill="#414b49" />
        {[47, 55, 63, 71, 79].map((x) => (
          <path key={x} d={`M${x} -17v34`} stroke="#131914" strokeWidth="4" />
        ))}
        <path
          d="M0 -12 17 -23H37V23H17L0 12Z"
          fill={paint('metal')}
          stroke="#1a2222"
          strokeWidth="2"
        />
        <rect x="-4" y="-13" width="11" height="26" rx="4" fill="#1e2625" />
        <rect
          x="-6"
          y="-8"
          width="5"
          height="16"
          rx="2"
          fill={emitting ? '#fff4d9' : '#ff7048'}
        />
      </g>
      <g transform={`translate(${spot} 183)`}>
        {emitting ? (
          <>
            <path d="M0 0 36 -8V8Z" fill={beam} opacity=".66" />
            <path d="M0 0H36" stroke="#ff4720" strokeWidth="5" />
            <path d="M0 0H36" stroke="white" strokeWidth="1.6" />
            <circle r="25" fill={paint('spot')} />
            <circle r="4" fill="white" />
          </>
        ) : (
          <path
            d="M0 0H36"
            stroke="#903315"
            strokeDasharray="4 3"
            strokeWidth="2"
          />
        )}
        <circle r="10" fill="none" stroke="#9f351e" strokeWidth="2" />
        <circle r="12" fill="none" stroke="#fff" strokeWidth="1.5" />
      </g>
      <g fill="#f2f5ed">
        <text x="22" y="57">
          Spiral track
        </text>
        <text x="557" y="82">
          Laser head
        </text>
        <text x="557" y="301">
          Laser beam
        </text>
      </g>
      <g fill="none" strokeLinejoin="round">
        {[
          'M22 69H181L221 109',
          `M681 94H${head + 109}L${head + 55} 148`,
          `M681 313H${spot + 118}L${spot} 195`,
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#141914" strokeWidth="4" />
            <path d={d} stroke="#e5ede0" strokeWidth="1.5" />
          </g>
        ))}
      </g>
      <circle
        cx="221"
        cy="109"
        r="5"
        fill="#b9f24c"
        stroke="#141914"
        strokeWidth="2"
      />
    </svg>
  );
}

// The reader extends 76 units from the spot, leaving 12 units of clearance
// for the sensor and its text at the right-hand end of the scan.
const scanStart = 88;
const scanLength = 350 - 2 * scanStart;

// Only transitions change the profile. Adjacent samples inside one pit must
// form a continuous depression. Anchor the annotation to the actual surface.
function trackProfile(marks: boolean[], visible: number) {
  let line = 'M0 108';
  let pitStart: number | undefined;
  let pitCentre: number | undefined;
  function finishPit(end: number) {
    if (pitStart === undefined) return;
    line += `H${end}V108`;
    if (end - pitStart >= 16) pitCentre ??= (pitStart + end) / 2;
    pitStart = undefined;
  }
  for (const [index, pit] of marks.entries()) {
    const position = index / marks.length;
    if (position >= visible) break;
    const x = scanStart + position * scanLength;
    if (pit && pitStart === undefined) {
      line += `H${x}V128`;
      pitStart = x;
    } else if (!pit) {
      finishPit(x);
    }
  }
  finishPit(scanStart + visible * scanLength);
  return { profile: line + 'H350', pitCentre };
}

export function OpticalDetail({ frame }: OpticalProps) {
  const uid = useId();
  const { reading, active, pit, emitting } = laserState(frame);
  const { profile, pitCentre } = trackProfile(
    frame.marks,
    reading ? 1 : frame.transfer,
  );
  const x = scanStart + scanLength * frame.transfer;
  const y = pit && (reading || frame.transfer > 0) ? 128 : 108;
  const source = reading ? -42 : 0;
  const light = active ? (pit ? 'Dim' : 'Bright') : 'Idle';
  const laser = reading ? 'Laser' : emitting ? 'Laser on' : 'Laser off';
  return (
    <svg
      viewBox="0 0 350 185"
      width="100%"
      height="100%"
      role="img"
      aria-label={
        reading
          ? `A sensor detects changes in reflected laser light as pits and lands pass. Sensor: ${light}.`
          : `A laser forms a pattern of pits and lands on the track. ${laser}.`
      }
      fill="#172017"
      textAnchor="middle"
      fontWeight="750"
      fontSize="15"
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor="#afccdb" />
          <stop offset=".6" stopColor="#dfebff" />
          <stop offset="1" stopColor="#c9d7e2" />
        </linearGradient>
      </defs>
      <path d={`${profile}V151H0Z`} fill={`url(#${uid})`} />
      <path
        d={profile}
        fill="none"
        stroke="#374542"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M0 151H350" stroke="#859798" />
      {pitCentre !== undefined && (
        <g transform={`translate(${pitCentre} 0)`}>
          <path d="M0 128V157" stroke="#394742" strokeWidth="1.5" />
          <circle cy="128" r="3.5" />
          <text y="175">Pit</text>
        </g>
      )}
      <path d="M310 108V157" stroke="#394742" strokeWidth="1.5" />
      <circle cx="310" cy="108" r="3.5" />
      <text x="310" y="175">
        Land
      </text>
      <g transform={`translate(${x} 0)`}>
        <g transform={`translate(${source} 0)`}>
          <text y="17">{laser}</text>
          <rect x="-25" y="24" width="50" height="23" rx="5" />
          <path d="M-15 47H15L10 55H-10Z" fill="#525e59" />
          <rect
            x="-9"
            y="51"
            width="18"
            height="5"
            rx="2"
            fill={emitting ? '#ff7048' : '#959e98'}
          />
          <path d="M-14 31H14M-14 38H14" stroke="#64736d" strokeWidth="2" />
        </g>
        {emitting ? (
          <>
            <path
              d={`M${source - 8} 56h16L0 ${y}Z`}
              fill="#ff7048"
              opacity=".5"
            />
            <path
              d={`M${source} 56L0 ${y}`}
              stroke="#df4820"
              strokeWidth={reading ? 3 : 5}
            />
            <circle cy={y} r="9" fill="#ff7048" opacity=".36" />
            <circle
              cy={y}
              r="4"
              fill="white"
              stroke="#e34b24"
              strokeWidth="2.5"
            />
          </>
        ) : (
          <path
            d={`M${source} 56L0 ${y}`}
            stroke="#68726a"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        )}
        {reading && (
          <>
            {active && (
              <g fill="#5949c8" stroke="#5949c8" opacity={pit ? '.65' : 1}>
                <path
                  d={`M0 ${y}L42 55`}
                  strokeWidth={pit ? 2 : 4}
                  strokeDasharray={pit ? '4 4' : undefined}
                />
                <path d="M39 59 28 65 38 71Z" />
              </g>
            )}
            <text x="42" y="17">
              Sensor
            </text>
            <rect x="8" y="24" width="68" height="29" rx="6" />
            <rect x="29" y="50" width="26" height="6" rx="2" fill="#8e82f1" />
            <text x="42" y="44" fill={active ? '#b9f24c' : '#fff'}>
              {light}
            </text>
          </>
        )}
      </g>
    </svg>
  );
}
