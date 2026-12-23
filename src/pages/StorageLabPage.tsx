import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs } from '@base-ui/react/tabs';
import {
  ArrowRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  Cpu,
  Disc3,
  HardDrive,
  Pause,
  Play,
  Power,
  RotateCcw,
  StepForward,
  ZoomIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StudioLayout } from '../components/StudioLayout';
import { HardDisk, MagneticDetail } from '../components/storage/HardDisk';
import { SolidState, CellDetail } from '../components/storage/SolidState';
import { OpticalDisc, OpticalDetail } from '../components/storage/OpticalDisc';
import { storageDevices } from '../data/syllabus';
import {
  chooseTarget,
  describe,
  INPUT,
  newSession,
  operate,
  play,
  switchPower,
  tick,
  type Session,
  type StorageDevice,
  type StorageFrame,
} from '../lib/storageLab';
import '../storage-lab.css';

const displays = {
  hdd: {
    Icon: HardDrive,
    Main: HardDisk,
    Detail: MagneticDetail,
    closeup: 'Magnetic surface',
    title: 'Choose a location',
    hint: 'Choose a track and sector or tap the platter, then press Write.',
  },
  ssd: {
    Icon: Cpu,
    Main: SolidState,
    Detail: CellDetail,
    closeup: 'Select a cell',
    title: 'Look inside a cell',
    hint: 'Press Write to watch electrons enter the floating gates of cells 2 and 4.',
  },
  optical: {
    Icon: Disc3,
    Main: OpticalDisc,
    Detail: OpticalDetail,
    closeup: 'Track close-up',
    title: 'Follow the laser',
    hint: 'Press Write to record four bits on a blank spiral track.',
  },
};

function useStorageSession(device: StorageDevice, active: boolean) {
  const [state, set] = useState(() => newSession(device));
  const [speed, setSpeed] = useState(1);
  const pause = () =>
    set((prev) => (prev.running ? { ...prev, running: false } : prev));
  useEffect(() => {
    if (!active) pause();
    const hidden = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', hidden);
    return () => document.removeEventListener('visibilitychange', hidden);
  }, [active]);
  useEffect(() => {
    if (!state.running || !active) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let id = 0;
    let previous = performance.now();
    const advance = (now: number) => {
      const dt = now - previous;
      if (dt > 0 && (!reduce.matches || dt >= 400)) {
        previous = now;
        const elapsed = Math.min(dt, reduce.matches ? 500 : 100) * speed;
        set((prev) => tick(prev, elapsed));
      }
      id = requestAnimationFrame(advance);
    };
    id = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(id);
  }, [active, state.running, speed]);
  const current = describe(state);
  const frame: StorageFrame = {
    ...state,
    ...current,
    input: INPUT,
    canSelect: current.free,
    selectTarget: (track, sector) =>
      set((prev) => chooseTarget(prev, track, sector)),
    selectCell: (cell) => set((prev) => ({ ...prev, cell })),
  };
  return { state, set, current, frame, pause, speed, setSpeed };
}
type Controller = ReturnType<typeof useStorageSession>;

function Bits({
  value,
  label,
  complete = false,
  selected,
}: {
  value: string;
  label: string;
  complete?: boolean;
  selected?: number;
}) {
  return (
    <div className="storage-bits" data-complete={complete}>
      <span>{label}</span>
      <code>
        <span className="sr-only">
          {value === '––––' ? 'No data yet' : value.split('').join(' ')}
        </span>
        {Array.from(value, (bit, i) => (
          <b key={i} data-selected={selected === i} aria-hidden="true">
            {bit}
          </b>
        ))}
      </code>
    </div>
  );
}

function Settings({ lab }: { lab: Controller }) {
  const { state, frame, current, set } = lab;
  if (state.device === 'hdd')
    return (
      <div className="storage-target">
        {(['track', 'sector'] as const).map((field) => (
          <label key={field}>
            {field === 'track' ? 'Track' : 'Sector'}
            <select
              value={frame[field]}
              disabled={!frame.canSelect}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (field === 'track') frame.selectTarget(value, frame.sector);
                else frame.selectTarget(frame.track, value);
              }}
            >
              {Array.from({ length: field === 'track' ? 5 : 12 }, (_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    );
  if (state.device === 'ssd')
    return (
      <div className="storage-power" data-powered={frame.powered}>
        <span>Cell {frame.cell + 1}</span>
        <Button
          variant="outline"
          disabled={!current.free || !current.written}
          onClick={() => set(switchPower)}
        >
          <Power /> {frame.powered ? 'Power off' : 'Power on'}
        </Button>
      </div>
    );
  return <span className="storage-disc-type">Recordable disc</span>;
}

function guidance(state: Session, current: Controller['current']) {
  const { stage, finished, written, phase, output } = current;
  const { title, hint } = displays[state.device];
  if (finished)
    return {
      title: 'Read complete',
      caption: `The drive recovered ${output} from the stored pattern.`,
    };
  if (phase === 'done' || (!stage && written)) {
    if (state.device === 'ssd')
      return {
        title: 'Data stored',
        caption:
          'Switch the power off to see whether the floating gates keep their charge.',
      };
    return {
      title: 'Data stored',
      caption:
        state.device === 'hdd'
          ? `Press Read to retrieve the data from track ${state.track}, sector ${state.sector}.`
          : 'Press Read to scan the same track with a low-power laser.',
    };
  }
  if (state.device === 'ssd' && !stage && INPUT[state.cell] === '1')
    return {
      title: 'This cell will stay at 1',
      caption:
        'Select cell 2 or 4 before writing to watch electrons move into the floating gate.',
    };
  return stage ?? { title, caption: hint };
}

function Explanation({ lab }: { lab: Controller }) {
  const { state, current } = lab;
  const info = guidance(state, current);
  const position = state.index + 1;
  return (
    <div className="storage-instructions">
      <div className="storage-progress" aria-hidden="true">
        {state.steps.map((step, i) => (
          <i key={i}>
            <span
              style={{
                width:
                  (i < state.index
                    ? 100
                    : i === state.index
                      ? state.progress * 100
                      : 0) + '%',
              }}
            />
          </i>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="studio-kicker">
          {current.paused && 'Paused · '}
          {position ? `Step ${position} of ${state.steps.length}` : 'Ready'}
          {position > 0 &&
            current.phase !== 'off' &&
            current.phase !== 'on' &&
            (current.operation === 'write' ? ' · Write' : ' · Read')}
        </div>
        <h3>{info.title}</h3>
        <p>{info.caption}</p>
      </div>
    </div>
  );
}

function Transport({ lab }: { lab: Controller }) {
  const { state, current, set, pause, speed, setSpeed } = lab;
  const { running } = state;
  const { free, powered, written, finished, paused } = current;
  const playLabel = running ? 'Pause' : paused ? 'Resume' : 'Play all';
  return (
    <fieldset className="storage-transport" aria-label="Playback controls">
      <div className="storage-actions">
        <Button
          disabled={!free || !powered}
          variant={written ? 'outline' : 'default'}
          onClick={() => set((prev) => operate(prev, 'write'))}
        >
          <ArrowDownToLine /> Write
        </Button>
        <Button
          disabled={!free || !powered || !written}
          onClick={() => set((prev) => operate(prev, 'read'))}
        >
          <ArrowUpFromLine /> Read
        </Button>
      </div>
      <div className="storage-play">
        <Button
          variant="accent"
          onClick={() => {
            if (running) pause();
            else
              set((prev) =>
                finished
                  ? operate(prev, 'replay')
                  : play(prev, paused ? 'resume' : 'all'),
              );
          }}
        >
          {running ? <Pause /> : <Play />} {playLabel}
        </Button>
        <Button
          variant="outline"
          disabled={running || finished}
          onClick={() => set((prev) => play(prev, 'step'))}
        >
          <StepForward /> Next step
        </Button>
        <Button
          variant="ghost"
          aria-label="Replay"
          onClick={() => set((prev) => operate(prev, 'replay'))}
        >
          <RotateCcw />
          <span>Replay</span>
        </Button>
      </div>
      <label className="storage-speed">
        <span>Speed</span>
        <select
          aria-label="Animation speed"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          {[0.5, 1, 2].map((value) => (
            <option value={value} key={value}>
              {value}×
            </option>
          ))}
        </select>
      </label>
    </fieldset>
  );
}

function Experiment({
  device,
  active,
}: {
  device: (typeof storageDevices)[number];
  active: boolean;
}) {
  const lab = useStorageSession(device.id, active);
  const { frame, current } = lab;
  const { Main, Detail, closeup } = displays[device.id];
  const focus =
    frame.phase === 'transfer' &&
    (device.id !== 'ssd' || frame.operation === 'read')
      ? Math.floor(INPUT.length * frame.transfer)
      : undefined;
  return (
    <div className="storage-experiment">
      <div className="storage-flow">
        <Bits
          label="Write"
          value={INPUT}
          selected={frame.operation === 'write' ? focus : undefined}
        />
        <ArrowRight aria-hidden="true" />
        <Bits
          label="Read"
          value={current.output}
          complete={current.finished}
          selected={frame.operation === 'read' ? focus : undefined}
        />
        {current.finished && (
          <Check className="storage-match" aria-label="Read complete" />
        )}
      </div>
      <div className="storage-bench">
        <div className="storage-device">
          <div className="storage-device-heading">
            <h2>{device.title}</h2>
            <Settings lab={lab} />
          </div>
          <div className="storage-figure">
            <Main frame={frame} />
          </div>
        </div>
        <div className="storage-sidebar">
          <div className="storage-inspect">
            <h2>
              <ZoomIn size={19} aria-hidden="true" />
              {closeup}
            </h2>
            <div className="storage-closeup">
              <Detail frame={frame} />
            </div>
          </div>
          <Explanation lab={lab} />
        </div>
      </div>
      <Transport lab={lab} />
    </div>
  );
}

function StorageNotes() {
  return (
    <>
      <div className="studio-concepts">
        <section>
          <h3>Magnetic storage</h3>
          <p>
            The actuator swings the arm between concentric tracks. The spinning
            platter brings the chosen sector under the head. An electromagnet
            sets the direction of magnetisation in tiny areas. The read head
            senses the magnetic pattern. Try another sector on the same track,
            then change tracks.
          </p>
        </section>
        <section>
          <h3>Solid-state storage</h3>
          <p>
            This NAND flash example uses one bit per cell. Voltage at the
            control gate allows electrons to cross a thin insulating layer by
            tunnelling. A floating gate retains the charge without power. An
            erased cell reads as 1 and a charged cell as 0. NAND and NOR are
            flash technologies. SSDs, SD cards and USB flash drives use flash
            memory.
          </p>
        </section>
        <section>
          <h3>Optical storage</h3>
          <p>
            In this simplified recordable disc model a laser forms pits along a
            spiral track, leaving flat lands in between. The pattern represents
            data. During reading a sensor detects changes in reflected light.
            CDs, DVDs and Blu-ray discs come in different formats, including
            read-only discs.
          </p>
        </section>
      </div>
      <p className="studio-muted">
        Each new Write starts with a fresh example at the selected location. The
        features and movements are enlarged for visibility. Animation times are
        for teaching and do not measure drive speeds.
      </p>
    </>
  );
}

export default function StorageLabPage() {
  const [params, setParams] = useSearchParams();
  const selected =
    storageDevices.find((device) => device.id === params.get('device')) ??
    storageDevices[0];
  return (
    <StudioLayout
      title="Storage Lab"
      kind="storage"
      sectionId="3.3"
      showSettings={false}
      collapseReference
      referenceTitle="Teacher notes"
      reference={<StorageNotes />}
    >
      <Tabs.Root
        className="storage-workspace"
        value={selected.id}
        onValueChange={(value) =>
          setParams({ device: String(value) }, { replace: true })
        }
      >
        <Tabs.List aria-label="Storage device" className="storage-tabs">
          {storageDevices.map(({ id, label }) => {
            const { Icon } = displays[id];
            return (
              <Tabs.Tab key={id} value={id}>
                <Icon size={18} />
                {label}
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
        {storageDevices.map((device) => (
          <Tabs.Panel value={device.id} key={device.id} keepMounted>
            <Experiment device={device} active={device.id === selected.id} />
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </StudioLayout>
  );
}
