// var express = require('express')
// var bodyParser = require('body-parser')
// var app = express()
// var http = require('http').Server(app)
// var io = require('socket.io')(http)
// var mongoose = require('mongoose')

// app.use(express.static(__dirname))
// app.use(bodyParser.json())
// app.use(bodyParser.urlencoded({ extended: false }))

// var dburl = 'mongodb+srv://admin123:P4wLVQ7nVhYnj@mongo-node.oacvkcg.mongodb.net/?appName=mongo-node'

// var Message = mongoose.model('Message', {
//     name: String,
//     message: String
// })

// var messages = [
//     { name: "john", message: "hello" },
//     { name: "jane", message: "hello" }
// ]

// app.get('/messages', (req, res) => {
//     res.send(messages)
// })

// app.post('/messages', async (req, res) => {
//     try {
//         const message = new Message(req.body);
//         await message.save();

//         io.emit('message', req.body);
//         res.sendStatus(200);
//     } catch (err) {
//         console.error(err);
//         res.sendStatus(500);
//     }
// });


// io.on('connection', (socket) => {
//     console.log('a user connected')
// })

// mongoose.connect(dburl)
//     .then(() => {
//         console.log('mongodb connected');
//     })
//     .catch(err => console.error(err));

// var server = http.listen(3000, () => {
//     console.log("i am running on port 3000", server.address().port)

// })

















const express = require('express');
const bodyParser = require('body-parser');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(express.static(__dirname));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// MongoDB connection string
const dburl = 'mongodb+srv://admin123:P4wLVQ7nVhYnj@mongo-node.oacvkcg.mongodb.net/?appName=mongo-node';

// Message model
const Message = mongoose.model('Message', {
  name: String,
  message: String
});

// Routes
app.get('/messages', async (req, res) => {
  try {
    const messages = await Message.find().lean();
    res.send(messages);
  } catch (err) {
    console.error('GET /messages error:', err);
    res.sendStatus(500);
  }
});

app.post('/messages', async (req, res) => {
  try {
    const message = new Message(req.body);
    await message.save();
    io.emit('message', req.body); // send to all clients
    res.sendStatus(200);
  } catch (err) {
    console.error('POST /messages error:', err);
    res.sendStatus(500);
  }
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('a user connected');
  socket.on('disconnect', () => console.log('user disconnected'));
});

// Connect to MongoDB then start server
mongoose.connect(dburl)
  .then(() => {
    console.log('mongodb connected');
    server.listen(3000, () => {
      console.log('Server running on port 3000');
    });
  })
  .catch(err => console.error('MongoDB connection error:', err));
