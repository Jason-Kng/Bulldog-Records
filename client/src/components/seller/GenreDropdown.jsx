import { useEffect, useId, useRef } from "react";
import "./GenreDropdown.css";

function GenreDropdown({ genres, selectedGenres, onChange }) {
  const dropdown = useRef(null);
  const labelID = useId();
  const summaryID = useId();
  const selectedNames = genres
    .filter((genre) => selectedGenres.includes(String(genre.genreID)))
    .map((genre) => genre.genre);

  useEffect(() => {
    function closeOutside(e) {
      if (!dropdown.current.contains(e.target)) {
        dropdown.current.open = false;
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      dropdown.current.open = false;
      dropdown.current.querySelector("summary").focus();
    }
  }

  return (
    <div className="genre-field">
      <span id={labelID}>Genre *</span>
      <details className="genre-dropdown" ref={dropdown} onKeyDown={handleKeyDown}>
        <summary id={summaryID} aria-labelledby={`${labelID} ${summaryID}`}>
          {selectedNames.join(", ") || "Select genres"}
        </summary>
        <div className="genre-dropdown-options" role="group" aria-labelledby={labelID}>
          {genres.map((genre) => {
            const genreID = String(genre.genreID);
            return (
              <label className="genre-dropdown-option" key={genreID}>
                <input
                  type="checkbox"
                  name="genres"
                  value={genreID}
                  checked={selectedGenres.includes(genreID)}
                  onChange={(e) => onChange(e.target.checked
                    ? [...selectedGenres, genreID]
                    : selectedGenres.filter((id) => id !== genreID))}
                />
                {genre.genre}
              </label>
            );
          })}
        </div>
      </details>
    </div>
  );
}

export default GenreDropdown;
