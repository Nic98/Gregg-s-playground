import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LiveBadge } from '../components/AppShell';
import { PageHeader } from '../components/PageHeader';
import { storageDevices, storageLabRoute } from '../data/syllabus';
import type { StorageDevice } from '../lib/storageLab';
import '../studio.css';
import './hardware-storage.css';

function DevicePreview({ id }: { id: StorageDevice }) {
  return (
    <div className="chapter-preview" aria-hidden="true">
      <svg
        viewBox="0 0 300 184"
        fill="none"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {id === 'hdd' && (
          <g stroke="#1a211b">
            <rect
              x="49"
              y="18"
              width="202"
              height="148"
              rx="18"
              fill="#171c18"
            />
            {[
              [61, 30],
              [239, 30],
              [61, 154],
              [239, 154],
            ].map(([x, y]) => (
              <circle key={x + y} cx={x} cy={y} r="4" fill="#aeb8ab" />
            ))}
            <circle cx="129" cy="92" r="65" fill="#cbd1c6" />
            {[56, 47, 38, 29].map((r) => (
              <circle
                key={r}
                cx="129"
                cy="92"
                r={r}
                stroke="#798977"
                strokeWidth="1.5"
              />
            ))}
            <path
              d="M129 36A56 56 0 0 1 157 43.5L143.5 67A29 29 0 0 0 129 63Z"
              fill="#b9f24c"
            />
            <circle cx="129" cy="92" r="16" fill="#353f35" />
            <circle cx="129" cy="92" r="5" fill="#fff" />
            <path d="M214 136L143 53L150 49L235 110Z" fill="#edf1e9" />
            <path d="M179 79L219 114" strokeWidth="4" />
            <circle cx="222" cy="122" r="17" fill="#798977" />
            <circle cx="222" cy="122" r="7" fill="#fff" />
          </g>
        )}
        {id === 'ssd' && (
          <g stroke="#26233a">
            <rect
              x="39"
              y="35"
              width="222"
              height="114"
              rx="12"
              fill="#26233a"
            />
            {Array.from({ length: 13 }, (_, i) => (
              <path
                key={i}
                d={`M${68 + i * 13.5} 138v11`}
                stroke="#f6d680"
                strokeWidth="8"
                strokeLinecap="butt"
              />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${51 + i * 51} 49)`}>
                <rect
                  width="45"
                  height="75"
                  rx="6"
                  fill="#504985"
                  stroke="#b2a7ff"
                  strokeWidth="1.5"
                />
                <rect
                  x="6"
                  y="10"
                  width="33"
                  height="10"
                  rx="3"
                  fill={i % 2 ? '#b9f24c' : '#a598f1'}
                />
                <rect
                  x="6"
                  y="24"
                  width="33"
                  height="16"
                  rx="3"
                  fill="#26233a"
                />
                {i % 2 === 1 &&
                  [13, 22, 31].map((x) => (
                    <circle
                      key={x}
                      cx={x}
                      cy="32"
                      r="3"
                      stroke="none"
                      fill="white"
                    />
                  ))}
                <text
                  x="22.5"
                  y="64"
                  fill="#fff"
                  stroke="none"
                  textAnchor="middle"
                  fontFamily="monospace"
                  fontSize="18"
                >
                  {i % 2 ? 0 : 1}
                </text>
              </g>
            ))}
          </g>
        )}
        {id === 'optical' && (
          <g stroke="#222721">
            <defs>
              <linearGradient id="disc-preview" x1="0" y1="0" x2="1" y2="1">
                {[
                  '#aea2ff',
                  '#bae0ef',
                  '#f8ffe1',
                  '#ffb999',
                  '#f6e6ff',
                  '#9e90fd',
                ].map((colour, i) => (
                  <stop key={i} offset={i / 5} stopColor={colour} />
                ))}
              </linearGradient>
            </defs>
            <circle cx="138" cy="92" r="74" fill="url(#disc-preview)" />
            {[68, 62, 56, 50, 44, 38, 32].map((r) => (
              <circle
                key={r}
                cx="138"
                cy="92"
                r={r}
                stroke="#252230"
                strokeOpacity=".32"
                strokeWidth="1"
              />
            ))}
            <circle cx="138" cy="92" r="19" fill="#fff" />
            <circle cx="138" cy="92" r="12" fill="var(--coral-soft)" />
            <path
              d="M237 119L177 75L223 135Z"
              stroke="#ff7048"
              fill="#ffad8e"
            />
            <circle cx="177" cy="75" r="5" fill="#ff7048" stroke="#fff" />
            <g transform="translate(232 126) rotate(45)">
              <rect x="-17" y="-11" width="12" height="22" rx="5" fill="#fff" />
              <rect
                x="-11"
                y="-17"
                width="40"
                height="34"
                rx="7"
                fill="#1d231d"
              />
              <path d="M0-7H16M0 0H16M0 7H16" stroke="#b7bbb7" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}

export default function HardwareStoragePage() {
  useEffect(() => {
    document.title = '3.3 Data storage · Gregg’s Playground';
  }, []);
  return (
    <main className="page-wrap section-page hardware-storage">
      <PageHeader
        variant="section"
        eyebrow="0478 / 3.3 · Hardware"
        title="Data storage"
        description="Three ways to store 1010. Write the bits, then read them back."
        breadcrumbs={[
          { label: 'Topic 3 · Hardware' },
          { label: '3.3 Data storage' },
        ]}
      />
      <section className="chapter-studios" aria-label="Storage devices">
        {storageDevices.map((device) => (
          <Link
            key={device.id}
            to={`${storageLabRoute}?device=${device.id}`}
            className="chapter-studio"
            data-device={device.id}
            aria-label={`Open ${device.title}`}
          >
            <div className="studio-row">
              <span className="studio-kicker">{device.medium}</span>
              <LiveBadge />
            </div>
            <DevicePreview id={device.id} />
            <h2>{device.title}</h2>
            <p>{device.description}</p>
            <span className="chapter-studio-cta">
              Open {device.label} <ArrowRight size={18} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
