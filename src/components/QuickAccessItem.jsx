import "./QuickAccessItem.css";

export default function QuickAccessItem({ title, desc, fileIcon }) {
  return (
    <div className='doc-item'>
      <img
        className='file-icon'
        src={fileIcon}
        alt='icon'
      ></img>
      <p className='doc-item__title'>{title}</p>
      <p className='doc-item__desc'>{desc}</p>
    </div>
  );
}
