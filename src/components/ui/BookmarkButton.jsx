import { LuBookmark } from "react-icons/lu";

function BookmarkButton({
  bookmarked = false,
  onClick,
  loading = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-label={
        bookmarked
          ? "Remove bookmark"
          : "Add bookmark"
      }
      className={`rounded-full p-3 transition ${
        bookmarked
          ? "bg-primary-500/20 text-primary-300"
          : "bg-bg-base/70 text-text-muted hover:bg-primary-500/10 hover:text-primary-300"
      }`}
    >
      <LuBookmark
        className={`size-5 ${
          bookmarked ? "fill-current" : ""
        }`}
      />
    </button>
  );
}

export default BookmarkButton;