const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to DB");

    // Delete all old listings
    await Listing.deleteMany({});
    console.log("Old data deleted");
     initData.data = initData.data.map((obj) => ({...obj, owner:'6a7eee065e58ff1a9aba7002'}));

    // Insert new listings
    await Listing.insertMany(initData.data);
    console.log("New data inserted");

    // Close MongoDB connection
    await mongoose.connection.close();
    console.log("Database connection closed");
}

main()
    .then(() => {
        console.log("Data was initialized successfully");
    })
    .catch((err) => {
        console.log("Error:", err);
    });