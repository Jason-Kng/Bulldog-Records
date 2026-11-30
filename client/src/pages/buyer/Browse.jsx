import Card from '../../components/buyer/ListingCard.jsx';
import './Browse.css';
import { useState, useEffect } from 'react';
import { getGenres, getListings } from '../../api/buyerApi.js';
import { Link } from 'react-router-dom';

function Browse() {
  const [listings, setlistings] = useState([]);
  const [genres, setGenres] = useState([]);
  const [genresLoaded, setGenresLoaded] = useState(false);
  const [genreError, setGenreError] = useState(null);

  useEffect(() => {
    getListings()
      .then(data => { setlistings(data); })
      .catch(error => console.error('Error fetching listings: ', error));
  }, []);

  useEffect(() => {
    let cancelled = false;
    getGenres()
      .then(data => {
        if (!cancelled) {
          setGenres(data);
        }
      })
      .catch(error => {
        if (!cancelled) {
          setGenreError(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setGenresLoaded(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <div>
        <div className='listing-section'>
          <h2>Featured Listings</h2>
          <div className='listing-scroll'>
            {listings.map((listing) => (
              <Card key={listing.listingID} listingID={listing.listingID} image={listing.photo} title={listing.title} artist={listing.artist} price={listing.price} seller={listing.name} />
            ))}

          </div>
        </div>
        <div className='listing-section'>
          <h2>Browse by Genre</h2>
          {!genresLoaded ? (
            <p>Loading genres ...</p>
          ) : genreError ? (
            <p role="alert">Unable to load genres: {genreError}</p>
          ) : genres.length === 0 ? (
            <p>No genres available.</p>
          ) : (
            <div className='listing-scroll genre-scroll'>
              {genres.map((genre) => (
                <Link className='genre-box' key={genre.genreID} to={`/search?genreID=${genre.genreID}`}>
                  {genre.genre}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

    </>
  );
}
export default Browse;
