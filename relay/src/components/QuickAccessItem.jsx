function QuickAccessItem({ title, desc, fileIcon }) {
  return (
    <div class='doc-item'>
      <img
        src={fileIcon}
        alt='icon'
      ></img>
      <p class='doc-item__title'>{title}</p>
      <p class='doc-item__desc'>{desc}</p>
    </div>
  );
}
