import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getGenreListings, searchListings } from "../../api/buyerApi";
import SearchCard from "../../components/buyer/SearchCard";
import "./SearchPage.css"


function Search() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("query");
  const genreID = searchParams.get("genreID");
  const isGenreSearch = searchParams.has("genreID");
  const requestKey = isGenreSearch ? `genre:${genreID}` : search?.trim() ? `search:${search}` : null;
  const [listings, setListings] = useState([]);
  const [genreName, setGenreName] = useState(null);
  const [loadedSearch, setLoadedSearch] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!requestKey) {
      return;
    }

    let cancelled = false;


    const request = isGenreSearch
      ? getGenreListings(genreID)
      : searchListings(search).then(listings => ({ listings, genre: null }));

    request
      .then(data => {
        if (!cancelled) {
          setListings(data.listings);
          setGenreName(data.genre);
          setError(null);
        }
      })
      .catch(e => {
        if (!cancelled) {
          setError(e.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedSearch(requestKey)
        }
      });

    return () => {
      cancelled = true;
    };

  }, [search, genreID, isGenreSearch, requestKey]);

  const loading = requestKey && loadedSearch !== requestKey;
  const heading = isGenreSearch
    ? (!loading && genreName ? `${genreName} Listings` : "Genre Listings")
    : "Search Listings";

  if (!loading && requestKey && error) {
    return <p role="alert">Unable to load search results: {error}</p>;
  }

  if (!requestKey) {
    return (
      <div className="listing-section">
        <h2>Search Listings</h2>
        <p>Enter a search term.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="listing-section">
        <h2>{heading}</h2>
        <p>Loading search result ...</p>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="listing-section">
        <h2>{heading}</h2>
        <p>{isGenreSearch ? `No listings found for ${genreName}.` : `No listings found for "${search}".`}</p>
      </div>
    );
  }

  return (
    <>
      <div>
        <div className='listing-section'>
          <h2>{heading}</h2>
          <div className='search-results'>
            {listings.map((listing) => (
              <SearchCard key={listing.listingID} listingID={listing.listingID} image={listing.photo} title={listing.title} artist={listing.artist} price={listing.price} seller={listing.name} />
            ))}

          </div>
        </div>
      </div>


    </>
  );
};

export default Search;
