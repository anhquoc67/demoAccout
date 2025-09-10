var express = require('express');
var router = express.Router();
const AccountModel = require("../models/account.model");
const multer = require('multer');
const path = require('path');
const {body, validationResult} = require('express-validator');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./public/images");
  },
  filename: (req, file, cb) => {
    cb(null, `img-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024},
});

// /account/search
router.get('/search', async (req, res) => {
  email = req.query.email;
  const accounts = await AccountModel.find({email: new RegExp(email)});
  res.render('account/index', { accounts });
});

// /account
router.get('/', async (req, res) => {
  const accounts = await AccountModel.find();
  res.render('account/index', { accounts });
});

// /account/create
router.get('/create', (req, res) => {
  res.render('account/create');
});

router.post('/create', [upload.single("image"), 
  body('email')
    .notEmpty()
    .withMessage("Email cn not empty")
    .isEmail()
    .withMessage("Email not wellform"),
  body('password')
    .notEmpty()
    .withMessage("Password can not empty")
    .isLength({ min: 3 })
    .withMessage("Password at least 3 characters"),
  body('confirm')
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Password and Confirm must be the same"),
], 
async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log(errors.errors);
    return res.render("account/create", { errors: errors.errors });
  }
  try {
    let acc = req.body;
    const img = req.file ? req.file.filename: '';
    acc.image = img;
    await AccountModel.create(acc);
    res.redirect('/account');
  }catch (err) {
    console.log(`Error creating account: ${err}`);
    res.render("account/create");
  }
});

module.exports = router;
