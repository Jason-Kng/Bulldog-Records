
import db from '../database/database.js';


const row = db
  .prepare("SELECT listingID, title, artist, EAN, isVerified FROM Listing ORDER BY listingID DESC LIMIT 1")
  .get();

console.log(row);