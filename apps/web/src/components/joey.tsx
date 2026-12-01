import type { SVGProps } from 'react';

/**
 * Joey, drawn once.
 *
 * The toy-poodle drawing is the interface, not a mascot in a corner: his pose is
 * the walk's state. `idle` sits by the door, `walking` trots with the timer,
 * `happy` celebrates a finished walk, `sheepish` is a walk that logged nothing,
 * and `find` is a surprise at home.
 *
 * Everything is filled from the `--color-joey-*` tokens, so the same drawing
 * works in the light and dark worlds without a second asset.
 */
export type JoeyPose = 'idle' | 'walking' | 'happy' | 'sheepish' | 'find';

type JoeyProps = SVGProps<SVGSVGElement> & {
  pose?: JoeyPose;
  /** Rendered height in px; the drawing keeps its 6:5 proportion. */
  size?: number;
  /** Tail, bob and hop motion. Off by default in dense rows. */
  animated?: boolean;
};

const FUR = 'var(--color-joey-fur)';
const FUR_DEEP = 'var(--color-joey-fur-deep)';
const CREAM = 'var(--color-joey-cream)';
const INK = 'var(--color-joey-ink)';
const BLUSH = 'var(--color-joey-blush)';
const MINT = 'var(--color-mint)';
const BUTTER = 'var(--color-butter)';

function Eyes({ pose }: { pose: JoeyPose }) {
  if (pose === 'happy') {
    return (
      <g stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none">
        <path d="M95 79q7-7 14 0" />
        <path d="M127 79q7-7 14 0" />
      </g>
    );
  }

  const look = pose === 'sheepish' ? 2.4 : pose === 'find' ? 0 : 0;
  const radius = pose === 'find' ? 7.6 : 6.6;

  return (
    <g>
      <circle cx={102} cy={78} r={radius} fill={INK} />
      <circle cx={134} cy={78} r={radius} fill={INK} />
      <circle cx={102 + look} cy={76} r={2.3} fill={CREAM} />
      <circle cx={134 + look} cy={76} r={2.3} fill={CREAM} />
    </g>
  );
}

function Mouth({ pose }: { pose: JoeyPose }) {
  if (pose === 'happy') {
    return (
      <path
        d="M110 101q8 12 16 0q-8 4-16 0Z"
        fill={INK}
        stroke={INK}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    );
  }
  if (pose === 'find') {
    return <ellipse cx={118} cy={105} rx={4} ry={5} fill={INK} />;
  }
  if (pose === 'sheepish') {
    return (
      <path
        d="M112 105q6-3 12 0"
        stroke={INK}
        strokeWidth={2.6}
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  return (
    <g stroke={INK} strokeWidth={2.6} strokeLinecap="round" fill="none">
      <path d="M118 100v5" />
      <path d="M118 105q-5 5-9 1" />
      <path d="M118 105q5 5 9 1" />
    </g>
  );
}

function Sparkles() {
  return (
    <g fill={BUTTER} stroke={FUR_DEEP} strokeWidth={1.4} strokeLinejoin="round">
      <path d="M196 52l3.4 7.6 7.6 3.4-7.6 3.4L196 74l-3.4-7.6-7.6-3.4 7.6-3.4Z" />
      <path d="M60 62l2.4 5.4 5.4 2.4-5.4 2.4L60 78l-2.4-5.4-5.4-2.4 5.4-2.4Z" />
    </g>
  );
}

export function Joey({
  pose = 'idle',
  size = 160,
  animated = true,
  className,
  ...props
}: JoeyProps) {
  const walking = pose === 'walking';
  const happy = pose === 'happy';
  const sheepish = pose === 'sheepish';
  const find = pose === 'find';

  const tail = happy
    ? { x: 200, y: 96 }
    : walking
      ? { x: 198, y: 104 }
      : find
        ? { x: 194, y: 116 }
        : sheepish
          ? { x: 182, y: 158 }
          : { x: 184, y: 150 };

  const body = walking
    ? { cx: 118, cy: 138, rx: 50, ry: 31 }
    : { cx: 118, cy: 141, rx: 47, ry: 33 };

  return (
    <svg
      viewBox="0 0 240 200"
      width={(size * 240) / 200}
      height={size}
      role="img"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <ellipse cx={118} cy={184} rx={64} ry={9} fill={INK} opacity={0.09} />

      {/* Tail, behind the body so the pom reads as fur, not a balloon. */}
      <g className={animated ? (walking || happy ? 'joey-wag' : undefined) : undefined}>
        <path
          d={`M150 146q${tail.x - 150} ${tail.y - 146 - 10} ${tail.x - 150} ${
            tail.y - 146
          }`}
          stroke={FUR_DEEP}
          strokeWidth={9}
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={tail.x} cy={tail.y} r={13} fill={FUR} />
        <circle cx={tail.x - 3} cy={tail.y - 3} r={6} fill={FUR_DEEP} opacity={0.35} />
      </g>

      <g
        className={
          animated ? (happy ? 'joey-hop' : walking ? 'joey-bob' : undefined) : undefined
        }
      >
        {/* Hind legs / haunch */}
        {walking ? (
          <g stroke={FUR} strokeWidth={15} strokeLinecap="round">
            <path d="M140 158l8 18" stroke={FUR_DEEP} />
            <path d="M160 154l12 16" stroke={FUR_DEEP} />
          </g>
        ) : (
          <ellipse cx={148} cy={162} rx={20} ry={16} fill={FUR_DEEP} opacity={0.9} />
        )}

        <ellipse cx={body.cx} cy={body.cy} rx={body.rx} ry={body.ry} fill={FUR} />

        {/* Front legs */}
        {walking ? (
          <g stroke={FUR} strokeWidth={14} strokeLinecap="round">
            <path d="M94 156l-4 20" />
            <path d="M114 160l2 18" />
          </g>
        ) : (
          <g stroke={FUR} strokeWidth={14} strokeLinecap="round">
            <path d="M100 160v20" />
            <path d="M128 160v20" />
          </g>
        )}

        {/* Collar and tag */}
        <path
          d="M90 120q28 12 56 0"
          stroke={MINT}
          strokeWidth={8}
          strokeLinecap="round"
          fill="none"
        />
        <circle
          cx={118}
          cy={129}
          r={5.2}
          fill={BUTTER}
          stroke={FUR_DEEP}
          strokeWidth={1.4}
        />

        {/* Ears, behind the head */}
        <g
          transform={
            walking
              ? 'rotate(-14 84 74)'
              : sheepish
                ? 'rotate(6 84 74)'
                : find
                  ? 'rotate(-4 84 74)'
                  : undefined
          }
        >
          <path
            d="M88 64C70 72 60 100 66 122c3 12 16 13 21 2 7-16 7-40 1-60Z"
            fill={FUR_DEEP}
          />
        </g>
        <g
          transform={
            walking
              ? 'rotate(14 152 74)'
              : sheepish
                ? 'rotate(-6 152 74)'
                : find
                  ? 'rotate(4 152 74)'
                  : undefined
          }
        >
          <path
            d="M148 64c18 8 28 36 22 58-3 12-16 13-21 2-7-16-7-40-1-60Z"
            fill={FUR_DEEP}
          />
        </g>

        {/* Head */}
        <g transform={find ? 'rotate(-9 118 84)' : undefined}>
          <circle cx={118} cy={84} r={43} fill={FUR} />

          {/* Topknot: the one silhouette that says "poodle" at 40px. */}
          <g fill={FUR}>
            <circle cx={102} cy={47} r={15} />
            <circle cx={118} cy={41} r={17} />
            <circle cx={134} cy={47} r={15} />
          </g>
          <g fill={FUR_DEEP} opacity={0.3}>
            <circle cx={110} cy={44} r={5} />
            <circle cx={126} cy={48} r={4} />
          </g>

          <ellipse cx={118} cy={103} rx={25} ry={19} fill={CREAM} />
          <ellipse cx={118} cy={95} rx={7.4} ry={5.4} fill={INK} />
          <ellipse cx={115.5} cy={93} rx={2} ry={1.4} fill={CREAM} opacity={0.7} />

          <Eyes pose={pose} />
          <Mouth pose={pose} />

          <ellipse cx={95} cy={96} rx={7.4} ry={4.6} fill={BLUSH} opacity={0.55} />
          <ellipse cx={141} cy={96} rx={7.4} ry={4.6} fill={BLUSH} opacity={0.55} />
        </g>
      </g>

      {happy ? <Sparkles /> : null}

      {walking ? (
        <g
          stroke="var(--color-ink-muted)"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.5}
        >
          <path d="M206 132h12" />
          <path d="M208 144h8" />
          <path d="M204 156h10" />
        </g>
      ) : null}

      {sheepish ? (
        <path
          d="M158 58c0 6 4 9 8 9-4 3-9 1-11-3-2-3-1-6 3-6Z"
          fill="var(--color-sky)"
          stroke={FUR_DEEP}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      ) : null}

      {find ? (
        <g fill={BUTTER} stroke={FUR_DEEP} strokeWidth={1.6} strokeLinejoin="round">
          <path d="M184 46l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
        </g>
      ) : null}
    </svg>
  );
}

/** Just the head, for the header, sign-in and small badges. */
export function JoeyMark({ size = 40, className, ...props }: JoeyProps) {
  return (
    <svg
      viewBox="0 0 160 150"
      width={(size * 160) / 150}
      height={size}
      role="img"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <g transform="translate(-38 0)">
        <path
          d="M88 64C70 72 60 100 66 122c3 12 16 13 21 2 7-16 7-40 1-60Z"
          fill={FUR_DEEP}
        />
        <path
          d="M148 64c18 8 28 36 22 58-3 12-16 13-21 2-7-16-7-40-1-60Z"
          fill={FUR_DEEP}
        />
        <circle cx={118} cy={84} r={43} fill={FUR} />
        <g fill={FUR}>
          <circle cx={102} cy={47} r={15} />
          <circle cx={118} cy={41} r={17} />
          <circle cx={134} cy={47} r={15} />
        </g>
        <g fill={FUR_DEEP} opacity={0.3}>
          <circle cx={110} cy={44} r={5} />
          <circle cx={126} cy={48} r={4} />
        </g>
        <ellipse cx={118} cy={103} rx={25} ry={19} fill={CREAM} />
        <ellipse cx={118} cy={95} rx={7.4} ry={5.4} fill={INK} />
        <ellipse cx={115.5} cy={93} rx={2} ry={1.4} fill={CREAM} opacity={0.7} />
        <Eyes pose="idle" />
        <Mouth pose="idle" />
        <ellipse cx={95} cy={96} rx={7.4} ry={4.6} fill={BLUSH} opacity={0.55} />
        <ellipse cx={141} cy={96} rx={7.4} ry={4.6} fill={BLUSH} opacity={0.55} />
      </g>
    </svg>
  );
}
