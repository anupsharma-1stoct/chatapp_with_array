import path from "path";
import express from "express";
import http from "http";
import { Server } from "socket.io"; // { Server } is "socket.io" defined variable.
import FilterBadWords from 'bad-words';

// import session from "express-session";

import {generateMessage} from './utils/messages';
import {addUser, removeUser, getUser, getUsersInRoom, getTotalUsersInRoom, removeRoom, getUsersInRoomWise} from './utils/users';

const app = express();

const server = http.createServer(app); // Node server can use both 'express' and 'socket.io'. Here it requires us to setup 'express' slightly in a different way. It doesn't change behavior of the server. This allows us to create a new web server. This allows us to setup 'socket.io' easily.

// Creating a new instance of 'socket.io' to configure web sockets to work with our server.
const io = new Server(server); // "socket.io" expects tobe called with the raw http server. Now our server supports 'web sockets'.


// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname,"../public/index.html"));
// });
        //OR
const publicDirectoryPath = path.join(__dirname,"../public");
app.use(express.static(publicDirectoryPath));

// We can further configure 'server.ts' to actually work with the client that connect to it.
io.on("connection", (socket) => {
    console.log('New Websocket connection!');

    socket.on('join', ({username, room}, callback)=>{
        const {error, user, users} = addUser({id: socket.id, username, room, createdAt: new Date()});
 
        if(error){
            return callback(error);
        }

        socket.join(user?.room);

        socket.emit('announcement', generateMessage('ADMIN',`Welcome '${user?.username}'`));
        socket.broadcast.to(user?.room).emit('announcement', generateMessage('Admin',`'${user?.username}' has joined the room '${user?.room}'!`));

        io.to(user?.room).emit('roomUsers', {
            room: user?.room,
            users: getUsersInRoom(user?.room),
            totalUsers: getTotalUsersInRoom(user?.room)
        });

        // io.to() : Used for sending msgs to all users in the rooom.
        // socker.to() : Used for sending msgs to all users in the rooom except the sender.

        io.emit('otherRoomsNUsers', users);

        callback();
    });

    socket.on('sendMessage', (message, callback)=>{
        const user = getUser(socket.id);
        const filter = new FilterBadWords();
        if(filter.isProfane(message)){
           return callback("Profane words aren't allowed!");
        }

        io.to(user.room).emit('userMessages', generateMessage(user.username, message));
        callback();
    });

    socket.on('sendLocation', (locationCoordinates, callback)=>{
        console.log(`Location:- latitude: ${locationCoordinates.latitude}, longitude: ${locationCoordinates.longitude}`);

        // io.emit('message', `https://www.google.com/maps?q=${locationCoordinates.latitude},${locationCoordinates.longitude}`); // *Earlier
        const user = getUser(socket.id);
        io.to(user.room).emit('locationMessage', generateMessage(user.username,`https://www.google.com/maps?q=${locationCoordinates.latitude},${locationCoordinates.longitude}`));

        callback();
    });

    socket.on('disconnect', ()=>{

        const user = removeUser(socket.id);
        
        if(user){
            io.to(user.room).emit('announcement', generateMessage('Admin', `${user.username} has left!`));

            io.to(user.room).emit('roomUsers', {
                room: user.room,
                users: getUsersInRoom(user.room),
                totalUsers: getTotalUsersInRoom(user?.room)
            });
            

            if(getTotalUsersInRoom(user?.room)==0){
                const usersUpdated = removeRoom();
                io.emit('otherRoomsNUsers', usersUpdated);
            }
            else{
                const usersUpdated = getUsersInRoomWise();
                io.emit('otherRoomsNUsers', usersUpdated);
            }
        }

    });
});

const port = process.env.PORT || 4000;

server.listen(port, ()=>{
    console.log(`Listening to the port ${port}`);
});

 

/* Now the 'web socket' is setup with the server. Same thing is to be done for the client side too.
For the client side, will use "/socket.io/socket.io.js" which belongs to client-side version of the 'socket.io' library. When we load this in, our client-side JS code will have access to its all of the stuffs in order to setup communication.*/