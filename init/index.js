const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js")


main()
.then(console.log("connected to db"))
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/OpenNest');
}

const initDb = async() => {
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj , owner : '68c813cec9e171ac4269e020'}))
    await Listing.insertMany(initData.data);
    console.log("data was init")
}

initDb();