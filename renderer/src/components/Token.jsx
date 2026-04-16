export default function Token({
  colorName,
  highlighted,
  dimmed,
  onClick,
  style,
}) {
  return (
    <button
      type="button"
      className={`token token--${colorName}${highlighted ? ' token--highlight' : ''}${
        dimmed ? ' token--dim' : ''
      }`}
      style={style}
      onClick={onClick}
      disabled={!onClick}
      aria-label={`${colorName} token`}
    />
  );
}
