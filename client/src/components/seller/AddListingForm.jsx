import { useEffect, useState } from "react";
import Button from "../Button";
import { getGenres } from "../../api/sellerApi";
import GenreDropdown from "./GenreDropdown";


function AddListingForm({ onEnter, onCancel }) {
  const [form, setForm] = useState({
    title: "",
    artist: "",
    releaseDate: "",
    mediaType: "",
    genres: [],
    EAN: "",
    condition: "",
    stock: "",
    price: "",
    photo: "",
  });
  const [genres, setGenres] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getGenres().then(setGenres).catch((error) => setError(error.message));
  }, []);

  // handle submit function from documentation (https://react.dev/learn/reacting-to-input-with-state, https://react.dev/reference/react-dom/components/form)
  function handleSubmit(e) {
    e.preventDefault();
    if (form.genres.length === 0) {
      setError("Select at least one genre");
      return;
    }
    setError("");
    onEnter(form); // call function from addlistingpage
  }

  // replace the whole object by creating a new one: https://react.dev/reference/react/useState
  // <input
  //         value={form.lastName}
  //         onChange={e => {
  //           setForm({
  //             ...form,
  //             lastName: e.target.value
  //           });
  //         }}
  //       />

  // pdates the field
  function handleChange(e) {
    // firstName: e.target.value
    if (e.target.type === "file") {

      setForm({ ...form, photo: e.target.files[0] });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  }


  return (

      <form onSubmit={handleSubmit}>
      {error && <p role="alert">{error}</p>}
      <p>
        <label>Title * </label>
        <input name="title" value={form.title} maxLength={50} onChange={handleChange} required/>
      </p>
      <p>
        <label>Artist * </label>
        <input name="artist" value={form.artist} maxLength={50} onChange={handleChange} required/>
      </p>
      <p>
        <label>Release Date </label>
        <input name="releaseDate" value={form.releaseDate} placeholder="YYYY-MM-DD" onChange={handleChange}/>
      </p>
      <p>
        <label>Media Type *</label>
        <select name="mediaType" value={form.mediaType} onChange={handleChange} required>
          <option value="select">Select</option>
          <option value="cd">CD</option>
          <option value="vinyl">Vinyl</option>
          <option value="cassette">Cassette</option>
          <option value="other">Other</option>
        </select>
      </p>
      <GenreDropdown
        genres={genres}
        selectedGenres={form.genres}
        onChange={(genres) => setForm({ ...form, genres })}
      />
      <p>
        <label>EAN (13 digits)</label>
        <input name="EAN" type="text" pattern="\d{13}" value={form.EAN} onChange={handleChange} />
      </p>
      <p>
        <label>Condition *</label>
        <select name="condition" value={form.condition} onChange={handleChange} required>
          <option value="select">Select</option>
          <option value="new">New</option>
          <option value="used">Used</option>
          <option value="open">Open</option>
        </select>
      </p>
      <p>
        <label>Stock *</label>
        <input name="stock" type="number" min={1} max={100} value={form.stock} onChange={handleChange} required/>
      </p>
      <p>
        <label>Price *</label>
        <input name="price" type="number" value={form.price} onChange={handleChange} required/>
      </p>
      <p>
        <label>Photo *</label>
        <input className="photo-upload" name="photo" type="file" accept="image/*" onChange={handleChange} required/>
      </p>

      <div class="add-listing-buttons-container">
        

        <Button text="Add Listing" type="submit" />
        <Button text="Cancel" onClick={onCancel} />
      </div>
    </form>

    
  );
}

export default AddListingForm;
