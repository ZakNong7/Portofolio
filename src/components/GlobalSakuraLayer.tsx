interface GlobalSakuraLayerProps {
  paused: boolean
}

const PETALS = [
  { left: '6%', size: 11, dur: '16s', delay: '-2s', drift: '48px', op: 0.62 },
  { left: '14%', size: 9, dur: '19s', delay: '-11s', drift: '-52px', op: 0.5 },
  { left: '23%', size: 12, dur: '15s', delay: '-6s', drift: '62px', op: 0.58 },
  { left: '34%', size: 8, dur: '21s', delay: '-14s', drift: '-40px', op: 0.45 },
  { left: '43%', size: 10, dur: '17s', delay: '-4s', drift: '54px', op: 0.52 },
  { left: '52%', size: 12, dur: '14.5s', delay: '-9s', drift: '-64px', op: 0.6 },
  { left: '61%', size: 9, dur: '18s', delay: '-1s', drift: '44px', op: 0.55 },
  { left: '69%', size: 13, dur: '13.5s', delay: '-7.5s', drift: '-72px', op: 0.68 },
  { left: '77%', size: 10, dur: '16.5s', delay: '-13s', drift: '-48px', op: 0.62 },
  { left: '84%', size: 12, dur: '14s', delay: '-3.5s', drift: '-84px', op: 0.66 },
  { left: '91%', size: 11, dur: '15.5s', delay: '-10s', drift: '-68px', op: 0.6 },
  { left: '96%', size: 9, dur: '17.5s', delay: '-5s', drift: '-92px', op: 0.52 },
]

export function GlobalSakuraLayer({ paused }: GlobalSakuraLayerProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {PETALS.map((petal, idx) => (
        <span
          key={idx}
          className="global-petal"
          data-paused={paused ? 'true' : 'false'}
          style={
            {
              '--p-left': petal.left,
              '--p-size': `${petal.size}px`,
              '--p-dur': petal.dur,
              '--p-delay': petal.delay,
              '--p-drift': petal.drift,
              '--p-op': petal.op,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
