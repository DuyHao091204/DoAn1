type Props = {
  label: string;
  value: string | number;
  sub?: string;
};

export default function StatCard({ label, value, sub }: Props) {
  return (
    <div className="bg-gray-800 rounded-xl p-5 flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide text-gray-400">
        {label}
      </span>

      <span className="text-2xl font-bold">{value}</span>

      {sub && <span className="text-xs text-gray-500">{sub}</span>}
    </div>
  );
}
