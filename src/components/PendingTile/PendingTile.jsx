import "./PendingTile.css";

export default function PendingTile({ amount, action }) {
  return (
    <div className='pending-tile'>
      <p className='pending-tile__amount'>{amount}</p>

      {/* reviewing and publishing */}
      <p className='pending-tile__action'>{action}</p>
    </div>
  );
}
