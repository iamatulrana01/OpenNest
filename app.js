if(process.env.NODE_ENV != "production"){
require('dotenv').config();
}

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const app = express();
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
//routes
const listings = require("./routes/listings.js");
const reviews = require("./routes/review.js");
const user = require("./routes/user.js");
//routes end
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

app.engine('ejs',ejsMate);
app.set("view engine" , "ejs");
app.set("veiws" , path.join(__dirname,"views"));
app.use(express.urlencoded({extended : true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")))

const dbUrl = process.env.atlasDB;
// const mongoUrl = 'mongodb://127.0.0.1:27017/OpenNest';
main().then((res) => {
 console.log("DB Connected");
})
.catch(err => {
    console.log(err);
})

async function main() {
  await mongoose.connect(dbUrl);
}
const store = MongoStore.create({
    mongoUrl : dbUrl,
    crypto : {secret : process.env.SECRET},
    touchAfter : 24*3600,
});

store.on("error" , () => {
    console.log("error in mongo session store" , err);
})
//root 
const sessionOption = {
    store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized : true,
    cookie: {
        expires : Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge : 7 * 24 * 60 * 60 * 1000,
        httpOnly : true,

    }
};

app.use(session(sessionOption))
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req , res , next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
})


app.use("/listings" , listings);
app.use("/listings/:id/reviews" , reviews);
app.use("/" , user);

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err , req , res , next) => {
    let{statusCode = 500 , message = "something went wrong"} = err;
    res.status(statusCode).render("error.ejs" ,{message})
    // res.status(statusCode).send(message)
})

app.listen(8080 , () =>{
    console.log("port is listening");
})