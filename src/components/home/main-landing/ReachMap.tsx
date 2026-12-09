type ReachMapProps = {
  label: string;
  dallasLabel: string;
  mexicoLabel: string;
};

export function ReachMap({ label, dallasLabel, mexicoLabel }: ReachMapProps) {
  return (
    <div className="ml-reach-map" role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/reach-north-america.png" alt="" width={1024} height={512} className="ml-reveal-zoom" />
      <span className="ml-map-label is-dallas">{dallasLabel}</span>
      <span className="ml-map-label is-mexico">{mexicoLabel}</span>
    </div>
  );
}
