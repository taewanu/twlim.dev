// A reader's tap toggles the switch and triggers Safari's haptics, which scripted clicks cannot do.
export function HapticSwitch() {
  return (
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- hidden from assistive tech; it only turns a tap into a toggle.
    <label
      aria-hidden="true"
      className="absolute inset-0 touch-none [-webkit-tap-highlight-color:transparent]"
    >
      <input
        type="checkbox"
        tabIndex={-1}
        ref={(input) => input?.setAttribute("switch", "")}
        onClick={(event) => event.stopPropagation()}
        className="invisible absolute m-0 size-px"
      />
    </label>
  );
}
