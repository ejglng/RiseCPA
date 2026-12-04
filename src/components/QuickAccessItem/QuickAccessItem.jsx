import "./QuickAccessItem.css";

export default function QuickAccessItem({ title, desc, fileIcon }) {
  return (
    <div className='doc-item'>
      <img
        src={fileIcon}
        className='file-icon'
        alt='icon'
      ></img>
      <p className='doc-item__title'>{title}</p>
      <p className='doc-item__desc'>{desc}</p>
    </div>
  );
}
