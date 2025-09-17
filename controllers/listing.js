const Listing = require("../models/listing.js")
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.Map_Token;
const geocodingClient = mbxGeocoding({accessToken : mapToken});

module.exports.index = async (req , res) => {
    const alllisiting = await Listing.find({});
    res.render("./listing/index.ejs" , {alllisiting});
}

module.exports.showListings = async (req , res) => {
    let {id} = req.params;

    const listing = await Listing.findById(id).
    populate({path : "reviews" , populate : {path : "author"}}).
    populate("owner")
    if(!listing){
        req.flash("error" , "Listing not Found");
        res.render("/listing" , {listing});
    }
    res.render("./listing/show.ejs" , {listing});
}


module.exports.updateListings = async (req , res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});
    let url = req.file.path;
    if(typeof req.file !== "undefined"){
    let filename = req.file.filename;
    listing.image = {url , filename};
    await listing.save();
    }
    req.flash("success" , "Listing Updated!");
    res.redirect(`/listings/${id}`)
}

module.exports.deleteListings = async (req , res) => {
    let {id} = req.params;
    let del = await Listing.findByIdAndDelete(id);
    req.flash("success" , "Listing Deleted!");
    res.redirect("/listings")
}

module.exports.editListings = async (req , res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
    res.render("./listing/edit.ejs" , {listing});
}


module.exports.addListings = async (req , res) => {
    let response = await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1,
})
.send();


    let url = req.file.path;
    let filename = req.file.filename;
    const newRequest = new Listing(req.body.listing);
    newRequest.owner = req.user._id;
    newRequest.image = {url , filename};
    newRequest.geometry = response.body.features[0].geometry;
    await newRequest.save();
    req.flash("success" , "New Listing Created!");
    res.redirect("/listings");
}