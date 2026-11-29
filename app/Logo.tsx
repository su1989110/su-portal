export default function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className={`logo ${size}`}>
      <i>SU.</i>
      <span>本真美學</span>
    </span>
  );
}
