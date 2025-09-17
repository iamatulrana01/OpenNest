const express = require("express")
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn, isOwner ,validateListing} = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const router = express.Router({ mergeParams: true });
const multer = require("multer");
const {storage} = require("../cloudconfig.js")
const upload = multer({storage})
//home
router.route("/")
.get(wrapAsync(listingController.index))
.post(isLoggedIn,validateListing,upload.single("listing[image]"),wrapAsync(listingController.addListings))

router.get("/new" , isLoggedIn ,(req , res) =>{
    res.render("./listing/new.ejs");
})

//for show route
router.route("/:id")
.get(wrapAsync(listingController.showListings))
.put(isLoggedIn,isOwner,upload.single("listing[image]"),validateListing ,wrapAsync(listingController.updateListings))
.delete(isLoggedIn ,isOwner,wrapAsync(listingController.deleteListings));

//for edit route
router.get("/:id/edit" , isOwner,isLoggedIn,wrapAsync(listingController.editListings));

//for adding new list


module.exports = router;