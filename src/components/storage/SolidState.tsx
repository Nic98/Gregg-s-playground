import { useId } from 'react';
import type { StorageFrame } from '../../lib/storageLab';
import './solid-state.css';

type CellProps = { frame: StorageFrame };

function cellState(frame: StorageFrame, index: number) {
  const { powered, phase, bits, operation, input, transfer } = frame;
  const active = powered && (phase === 'seek' || phase === 'transfer');
  const writing = active && operation === 'write' && input[index] === '0';
  const reading =
    powered &&
    operation === 'read' &&
    (phase === 'transfer' || phase === 'done');
  const charged = bits[index] === '0';
  return {
    charged,
    reading,
    bias: writing || reading || (active && operation === 'read'),
    chargeProgress: writing ? transfer : Number(charged),
    charging: writing && phase === 'transfer',
  };
}

// A few representative electrons illustrate the charge, not a literal count.
function Electrons({ progress }: { progress: number }) {
  return (
    <g>
      {[111, 139, 167, 195, 223].map((x, index) => {
        const t = Math.min(1, Math.max(0, (progress - index * 0.12) / 0.52));
        const y = 185 - 69 * t;
        return (
          <g key={x}>
            {t < 1 && (
              <path
                d={`M${x} 185V125m-4 4 4-4 4 4`}
                stroke="#d8cfff"
                strokeWidth="2"
                strokeDasharray="4 3"
                fill="none"
              />
            )}
            <circle
              cx={x}
              cy={y}
              r="10"
              fill="#efeaff"
              stroke="#5146bf"
              strokeWidth="2"
            />
            <path
              d={`M${x - 4} ${y}h8`}
              stroke="#4339ac"
              strokeLinecap="round"
              strokeWidth="2.5"
            />
          </g>
        );
      })}
    </g>
  );
}

export function SolidState({ frame }: CellProps) {
  const id = useId();
  const { cell, powered, phase, operation, transfer, bits } = frame;
  const { charged, reading, bias, charging, chargeProgress } = cellState(
    frame,
    cell,
  );
  const signal = reading && !charged;
  let status = charged ? 'Charge trapped' : 'No trapped charge';
  if (!powered) status = 'Power off · data retained';
  else if (charging) status = 'Electrons move up';
  else if (reading) status = charged ? 'No current → 0' : 'Current flows → 1';
  else if (phase === 'seek' && bias) status = 'Applying voltage';
  const gate = bias ? 'var(--acid)' : '#53624e';
  const voltage = phase === 'seek' ? frame.progress : 1;
  const wire = signal ? 'var(--acid)' : '#a9b9b5';
  return (
    <svg
      className="ssd-cross-section"
      width="100%"
      height="100%"
      viewBox="0 0 490 276"
      aria-label={`Flash memory cell ${cell + 1}, bit ${bits[cell]}. ${status}. The control gate sits above an insulated floating gate and a silicon channel.`}
    >
      <defs>
        <pattern
          id={`${id}-oxide`}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-1 1l2-2 M0 7l7-7 M6 8l2-2"
            stroke="#ffd6ad"
            strokeWidth="2"
          />
        </pattern>
        <linearGradient id={`${id}-silicon`} x2="0" y2="1">
          <stop stopColor="#364c4d" />
          <stop offset="1" stopColor="#21302e" />
        </linearGradient>
      </defs>
      <path d="M167 17v22" stroke="#53624e" strokeWidth="5" />
      <path d={`M167 17v${22 * voltage}`} stroke={gate} strokeWidth="5" />
      <circle cx="167" cy="16" r="6" fill={gate} />
      <rect
        x="84"
        y="67"
        width="166"
        height="100"
        rx="9"
        fill="#534637"
        stroke="#e7c199"
      />
      <rect
        x="84"
        y="67"
        width="166"
        height="100"
        rx="9"
        fill={`url(#${id}-oxide)`}
      />
      <rect
        x="84"
        y="36"
        width="166"
        height="42"
        rx="8"
        fill="#53624e"
        stroke="#c6e0af"
      />
      {bias && (
        <rect
          x="84"
          y="36"
          width="166"
          height="42"
          rx="8"
          fill={gate}
          opacity={voltage}
        />
      )}
      {bias ? (
        (operation === 'write' ? [111, 139, 167, 195, 223] : [139, 195]).map(
          (x) => (
            <path
              key={x}
              d={`M${x - 6} 57h12m-6 -6v12`}
              stroke="var(--ink)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity={voltage}
            />
          ),
        )
      ) : (
        <path
          d="M101 57h132"
          stroke="#91a68a"
          strokeDasharray="6 5"
          strokeWidth="2"
        />
      )}
      <rect
        x="94"
        y="89"
        width="146"
        height="56"
        rx="6"
        fill="#352e65"
        stroke="#d8cfff"
        strokeWidth="2"
      />
      {!charging && !charged && (
        <text x="167" y="123" textAnchor="middle" fill="#e4dfff">
          Empty
        </text>
      )}
      <rect
        x="17"
        y="165"
        width="300"
        height="94"
        rx="15"
        fill={`url(#${id}-silicon)`}
        stroke="#71918f"
      />
      {[33, 251].map((x) => (
        <rect
          key={x}
          x={x}
          y="165"
          width="50"
          height="38"
          rx="6"
          fill="#779490"
          stroke="#a7c2bd"
        />
      ))}
      <path
        d="M58 185h218"
        stroke="#192424"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path
        d="M58 185h218"
        stroke={wire}
        strokeWidth={signal ? 5 : 2}
        strokeDasharray={signal ? '11 8' : '3 5'}
        strokeDashoffset={signal ? -transfer * 190 : 0}
      />
      {signal && (
        <path
          d="M266 178l10 7-10 7"
          stroke={wire}
          fill="none"
          strokeWidth="3"
        />
      )}
      {reading && charged && (
        <g>
          <circle cx="167" cy="185" r="14" fill="#462719" stroke="#ff946f" />
          <path
            d="M161 179l12 12m0 -12-12 12"
            stroke="#ffad8c"
            strokeWidth="3"
          />
        </g>
      )}
      {(charging || charged) && <Electrons progress={chargeProgress} />}
      <text
        x="167"
        y="238"
        textAnchor="middle"
        fill={signal ? 'var(--acid)' : '#ffffff'}
      >
        {status}
      </text>
      {[
        { label: 'Control gate', x: 249, y: 57, color: '#c5ef8b' },
        { label: 'Floating gate', x: 240, y: 116, color: '#c2b9ff' },
        { label: 'Thin insulator', x: 247, y: 155, color: '#ffd6ad' },
        {
          label: 'Silicon channel',
          x: 223,
          y: 194,
          color: '#a6d8d0',
          offset: 19,
        },
      ].map(({ label, x, y, color, offset = 0 }) => (
        <g key={label}>
          <path
            d={`M${x} ${y}l${offset} ${offset}H325`}
            fill="none"
            stroke={color}
            strokeWidth="1.5"
          />
          <circle cx={x} cy={y} r="3.5" fill={color} />
          <text x="334" y={y + offset + 6} fill={color}>
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function CellDetail({ frame }: CellProps) {
  return (
    <fieldset className="ssd-cells">
      <legend className="sr-only">Inspect a flash memory cell</legend>
      <div className="ssd-cells__choices">
        {Array.from(frame.bits, (bit, index) => {
          const { bias, chargeProgress } = cellState(frame, index);
          return (
            <button
              type="button"
              key={index}
              aria-pressed={frame.cell === index}
              onClick={() => frame.selectCell(index)}
            >
              Cell {index + 1}
              <svg
                viewBox="0 0 56 36"
                width="56"
                height="36"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="2"
                  width="48"
                  height="8"
                  rx="3"
                  fill={bias ? 'var(--acid)' : '#53624e'}
                  stroke="#53624e"
                />
                <rect
                  x="4"
                  y="13"
                  width="48"
                  height="16"
                  rx="3"
                  fill="#352e65"
                />
                {[16, 28, 40].map((x, i) => (
                  <circle
                    key={x}
                    cx={x}
                    cy="21"
                    r="3.5"
                    fill="#e4dfff"
                    opacity={chargeProgress >= (i + 1) / 3 ? 1 : 0}
                  />
                ))}
                <rect y="32" width="56" height="4" rx="2" fill="#71918f" />
              </svg>
              <strong>{bit}</strong>
            </button>
          );
        })}
      </div>
      <div className="ssd-cells__key">
        <span>Uncharged = 1</span>
        <span>Charged = 0</span>
      </div>
    </fieldset>
  );
}
