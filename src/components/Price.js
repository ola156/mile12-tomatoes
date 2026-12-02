// Shows a naira amount with a small currency sign and a large number.
// The sign uses the phone's own font, so it always shows correctly.
export default function Price({ amount, className = "" }) {
  const digits = String(Math.round(Number(amount) || 0)).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );
  return (
    <span className={className}>
      <span
        className="mr-0.5 font-sans font-bold"
        style={{ fontSize: "0.5em", verticalAlign: "0.7em" }}
      >
        ₦
      </span>
      {digits}
    </span>
  );
}
