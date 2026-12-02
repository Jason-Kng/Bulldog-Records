

// Fetch data from MusicBrainz API to verify listing's barcode (EAN number)
// https://musicbrainz.org/ws/2/release/?query=artist:"The Velvet Underground" AND release:"White Light/White Heat"&fmt=json

// Search by title, primary type, artist, date
// releases["title"]
// releases["release-group"]["primary-type"]
// releases["artist-credit"]["name"]
// releases["date"]
// releases["barcode"]

const BASE_URL = "https://musicbrainz.org/ws/2/release/";

const HEADERS = {
  "User-Agent": "BulldogRecords/1.0 (jek305@msstate.edu)",
};


function clean(text) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, ""); // make lowercase
}

export async function validateBarcode(title, artist, barcode) {
  const url = `${BASE_URL}?query=barcode:(${barcode} OR ${barcode.slice(1)})&fmt=json`;

  try {
    let response;

    // musicbrainz returns 503 when busy/rate-limited, so try up to 3 times
    for (let attempt = 1; attempt <= 3; attempt++) {
      response = await fetch(url, { headers: HEADERS });
      if (response.status !== 503) break;
      await new Promise((resolve) => setTimeout(resolve, 1000)); // wait 1 second
    }

    const data = await response.json();

    for (const release of data.releases) {
      const releaseArtist = release["artist-credit"][0].name;

      if (
        release.barcode.replace(/^0+/, "") === barcode.replace(/^0+/, "") &&
        clean(release.title) === clean(title) &&
        clean(releaseArtist) === clean(artist)
      ) {
        return true;
      }
    }
  } catch (error) {
    console.error(error.message);
  }

  return false;
}