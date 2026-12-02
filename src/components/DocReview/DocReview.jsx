import "./DocReview.css";

export default function DocReview({ title, status, fileIcon }) {
  return (
    <div className='doc-review'>
      <img
        src={fileIcon}
        className='file-icon'
        alt='icon'
      ></img>
      <p className='doc-review__title'>{title}</p>
      <p className='doc-review__status'>{status}</p>
      <p className='doc-review__review-link'>
        Review {">"}
        {">"}
      </p>
    </div>
  );
}
