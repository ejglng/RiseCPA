import "./ActionTile.css";

export default function ActionTile({ title, desc, fileIcon }) {
  return (
    <div className='action-tile'>
      <img
        className='action-tile__icon'
        src={fileIcon}
        alt='Icon'
      />
      <p className='action-tile__title'>{title}</p>
      <p className='action-tile__desc'>{desc}</p>
    </div>
  );
}
