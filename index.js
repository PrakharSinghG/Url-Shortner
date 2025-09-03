const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const connectToMongoDB = require("./connect");
const { restrictToLoggedinUserOnly, checkAuth } = require("./middlewares/auth");

const Url = require("./models/url");

const urlRoutes = require("./routes/url");
const staticRouter = require("./routes/staticRouter");
const userRoutes = require("./routes/user");

const app = express();
const port = 3000;

connectToMongoDB("mongodb://localhost:27017/urlShortner").then(() => {
  console.log("Connected to MongoDB");
});

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use("/url", restrictToLoggedinUserOnly, urlRoutes);
app.use("/user", userRoutes);
app.use("/", staticRouter);

app.get("/:shortId", async (req, res) => {
  const { shortId } = req.params;
  const urlEntry = await Url.findOneAndUpdate(
    { shortId },
    { $push: { visitHistory: { timestamp: Date.now() } } }
  );
  if (!urlEntry) {
    return res.status(404).send("Short URL not found");
  }
  res.redirect(urlEntry.redirectUrl);
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
