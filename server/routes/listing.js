import express from 'express';
import db from '../database/database.js';

const router = express.Router();

router.get('/genres', (req, res) => {
  try {
    const genres = db.prepare("SELECT * FROM Genre ORDER BY genre").all();
    res.json(genres);
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve genres" });
  }
});

router.get('/genres/:genreID/listings', (req, res) => {
  const genreID = Number(req.params.genreID);
  if (!Number.isSafeInteger(genreID) || genreID <= 0) {
    return res.status(400).json({ error: "Invalid genre" });
  }

  try {
    const genre = db.prepare("SELECT * FROM Genre WHERE genreID = ?").get(genreID);
    if (!genre) {
      return res.status(404).json({ error: "Genre not found" });
    }
    const listings = db.prepare(`
      SELECT Listing.*, User.name
      FROM Listing
      JOIN Seller ON Listing.sellerID = Seller.sellerID
      JOIN User ON Seller.userID = User.userID
      WHERE EXISTS (
        SELECT 1 FROM ListingGenre
        WHERE ListingGenre.listingID = Listing.listingID
          AND ListingGenre.genreID = ?
      )
        AND Listing.listingStatus = 'active'
        AND Listing.stock > 0
        AND Seller.accountStatus = 'active'
        AND Seller.approvalStatus = 'approved'
      ORDER BY Listing.listingID DESC
    `).all(genreID);

    res.json({ genre: genre.genre, listings });
  } catch (error) {
    res.status(500).json({ error: "Failed to retrieve genre listings" });
  }
});

router.get('/', (req, res) => {

  const stmt = db.prepare(`
        SELECT
            Listing.Title,
            Listing.Artist,
            Listing.ListingID,
            Listing.Price,
            Listing.Photo,
            Listing.SellerID,
            User.Name,
            Seller.Accountstatus,
            Seller.Approvalstatus
        FROM Listing
        JOIN Seller ON Listing.SellerID = Seller.SellerID
        JOIN User ON Seller.UserID = User.UserID
        WHERE
            Listing.Listingstatus NOT IN ('pending', 'deactivated', 'removed')
            AND Seller.Accountstatus = 'active'
            AND Seller.Approvalstatus = 'approved'
        ORDER BY RANDOM()
        LIMIT 15
        `
  );
  try {
    const results = stmt.all();

    return res.status(200).json(results);
  } catch (e) {
    res.status(500).json("error: ", "Server Error");
  }
});

router.get('/details/:id', (req, res) => {
  const listingID = Number(req.params.id);
  if (!Number.isSafeInteger(listingID) || listingID <= 0) {
    return res.status(400).json({ error: "Invalid listing ID" });
  }
  const stmt = db.prepare(`
        SELECT
            Listing.*,
            User.Name AS Sellername
        FROM Listing
        JOIN Seller ON Listing.sellerID = Seller.sellerID
        JOIN User ON Seller.userID = User.userID
        WHERE Listing.ListingID = ?
        `
  );

  try {
    const results = stmt.get(listingID);
    if (!results) {
      return res.status(404).json({ error: "Listing not found" });
    }


    const genres = db.prepare(`
      SELECT Genre.genre FROM ListingGenre
      JOIN Genre ON ListingGenre.genreID = Genre.genreID
      WHERE ListingGenre.listingID = ?
      ORDER BY Genre.genreID
    `).all(listingID);
    if (genres.length > 0) {
      results.genre = genres.map((genre) => genre.genre).join(", ");
    }

    return res.status(200).json(results);
  } catch (e) {
    res.status(500).json({ error: "Server Error" });
  }
});

router.get('/search', (req, res) => {
  const query = req.query.query
  if (typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ error: "Search term is required" });
  }

  const stmt = db.prepare(`
        SELECT
            Listing.*,
            User.Name
        FROM Listing
        JOIN Seller ON Listing.sellerID = Seller.sellerID
        JOIN User ON Seller.userID = User.userID
        WHERE
            (Listing.title LIKE ? OR Listing.artist LIKE ?)
            AND Listingstatus NOT IN ('pending', 'deactivated', 'removed')
        `
  );

  try {
    const results = stmt.all(`%${query.trim()}%`, `%${query.trim()}%`);
    return res.status(200).json(results);
  } catch (e) {
    return res.status(500).json({ error: "Server Error" });
  }

});

router.get('/:id/suggest', (req, res) => {
  const listingID = Number(req.params.id);
  if (!Number.isSafeInteger(listingID) || listingID <= 0) {
    return res.status(400).json({ error: "Invalid listing ID" });
  }
  const stmt = db.prepare(`
        SELECT
            Listing.Title,
            Listing.Artist,
            Listing.ListingID,
            Listing.Price,
            Listing.Photo,
            Listing.SellerID,
			Listing.genre,
            User.Name,
            Seller.Accountstatus,
            Seller.Approvalstatus
        FROM Listing
        JOIN Seller ON Listing.SellerID = Seller.SellerID
        JOIN User ON Seller.UserID = User.UserID
        WHERE (
            EXISTS (
              SELECT 1 FROM ListingGenre
              WHERE ListingGenre.listingID = Listing.listingID
                AND ListingGenre.genreID IN (
                  SELECT genreID FROM ListingGenre WHERE listingID = ?
                )
            )
            OR artist = (SELECT Listing.artist FROM Listing WHERE ListingID = ?)
          )
            AND Listing.Listingstatus = 'active'
            AND Seller.Accountstatus = 'active'
            AND Seller.Approvalstatus = 'approved'
			AND listingID != ?
			AND Listing.stock > 0
        `
  );

  try {
    const results = stmt.all(listingID, listingID, listingID);
    return res.status(200).json(results);
  } catch (e) {
    res.status(500).json("error: ", "Server Error");
  }
})


export default router;
