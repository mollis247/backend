const express = require('express');
const app = express();
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');
const mongoose = require('mongoose');

app.use(cors());
app.use(express.json({ limit: '50mb' }));

mongoose.connect(process.env.MOLLIS_URI)
.then(() => console.log('database connected successfully'))
.catch(err => console.log('Error connecting to DB', err));

// Routes
const orderRouter = require("./routes/order.routes");
const userRouter = require("./routes/user.routes");
const productRouter = require("./routes/product.routes");

app.use('/api/v1', orderRouter);
app.use('/api/v1', userRouter);
app.use('/api/v1', productRouter);

app.listen(process.env.PORT, () => {
  console.log('server started successfully');
});
