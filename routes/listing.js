const express = require("express"); 
const router = express.Router(); 
const wrapAsync = require("../utils/wrapAsync.js"); 
const Listing = require("../models/listing.js"); 
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");
const multer = require("multer");
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage})

// Index Route
router.get("/", wrapAsync(async (req, res) => { 
    const allListings = await Listing.find({}); 
    res.render("listings/index.ejs", { allListings }); 
}));



// New Route
router.get("/new",isLoggedIn, (req, res) => { 
    res.render("listings/new.ejs"); 
}); 

// Show Route
router.get("/:id", wrapAsync(async (req, res) => { 
    const { id } = req.params;
        const listing = await Listing.findById(id)
            .populate({
                path: "reviews",
                populate: {
                    path: "author"
                }
            })
            .populate("owner"); 
    if (!listing) { 
        req.flash("error", "Listing you requested for does not exist!"); 
        return res.redirect("/listings"); // Fixed: Added return to stop execution
    } 
    res.render("listings/show.ejs", { listing }); 
})); 

router.post(
    "/",
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(async (req, res) => {

        console.log("BODY:", req.body);
        console.log("FILE:", req.file);

        const newListing = new Listing(req.body.listing);

        newListing.owner = req.user._id;

        if (req.file) {
            newListing.image = req.file.path;
        }

        await newListing.save();

        req.flash("success", "New Listing Created!");
        res.redirect("/listings");
    })
);

 

// Edit Route
router.get("/:id/edit",isLoggedIn,isOwner, wrapAsync(async (req, res) => { 
    let { id } = req.params; 
    const listing = await Listing.findById(id); 
    if (!listing) { 
        req.flash("error", "Listing you requested for does not exist!"); 
        return res.redirect("/listings"); // Fixed: Added return to stop execution
    } 
    res.render("listings/edit.ejs", { listing }); 
})); 

// Update Route
router.put("/:id", isLoggedIn,isOwner,validateListing, wrapAsync(async (req, res) => { 
    let { id } = req.params; 
    await Listing.findByIdAndUpdate(id, { ...req.body.listing }); 
    req.flash("success", "Listing Updated"); 
    res.redirect(`/listings/${id}`); // Fixed: Changed single quotes to backticks
})); 

// Delete Route
router.delete("/:id",isLoggedIn,isOwner, wrapAsync(async (req, res) => { 
    let { id } = req.params; 
    let deletedListing = await Listing.findByIdAndDelete(id); 
    req.flash("success", "Listing Deleted!"); 
    res.redirect("/listings"); 
})); 

module.exports = router;




