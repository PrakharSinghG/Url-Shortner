const shortid = require("shortid");
const Url = require("../models/url");

async function handleGenerateShortUrl(req, res) {
  // Logic to generate a short URL
  const body = req.body;
  if (!body.url) {
    return res.status(400).json({ error: "URL is required" });
  }
  const shortID = shortid();
  await Url.create({
    shortId: shortID,
    redirectUrl: req.body.url,
    visitHistory: [],
    createdBy: req.user._id,
  });

  return res.render("home", { shortUrl: `http://localhost:3000/${shortID}` });
  // return res.json({ id: shortID });
}

async function handleGetAnalytics(req, res) {
  const shortId = req.params.shortId;
  const urlEntry = await Url.findOne({ shortId });
  if (!urlEntry) {
    return res.status(404).json({ error: "Short URL not found" });
  }
  return res.json({
    shortId: urlEntry.shortId,
    totalClicks: urlEntry.visitHistory.length,
    redirectUrl: urlEntry.redirectUrl,
    visitHistory: urlEntry.visitHistory,
  });
}

module.exports = { handleGenerateShortUrl, handleGetAnalytics };
