const users: any = [];

type user = {
    id: any,
    username: string,
    room: any,
    createdAt: any
}

// Cleaning the data:
const addUser = ({ id, username, room, createdAt }: user) => {
    username = username.trim().toLocaleLowerCase();

    room = room.trim().toLocaleLowerCase();

    // Validating the data:
    if (!username || !room) {
        return {
            error: 'Username and room are required!'
        }
    }

    const existingUser = users.find((user: user) => {
        return user.room === room && user.username === username;
    });

    if (existingUser) {
        return {
            error: 'Username already exists. Try another one!'
        }
    }


    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    let month = months[createdAt.getMonth()];
    let date = '';
    if (createdAt.getDate() == 1) {
        date = createdAt.getDate() + 'st ';
    }
    else if (createdAt.getDate() == 2) {
        date = createdAt.getDate() + 'nd ';
    }
    else if (createdAt.getDate() == 3) {
        date = createdAt.getDate() + 'rd ';
    }
    else{
        date = createdAt.getDate() + 'th ';
    }

    const formatAMPM = (date:any) => {
        let hours = date.getHours();
        let minutes = date.getMinutes();
        let ampm = hours >= 12 ? 'pm' : 'am';
        hours = hours % 12;
        hours = hours ? hours : 12;
        minutes = minutes.toString().padStart(2, '0');
        let strTime = hours + ':' + minutes + ' ' + ampm;
        return strTime;
    }

    createdAt = date + month + ', ' + createdAt.getFullYear()+' | '+formatAMPM(createdAt);

    const user = { id, username, room, createdAt };
    users.push(user);
    return { user, users };

}

const removeUser = (id: any) => {
    const index = users.findIndex((user: user) => user.id === id);

    if (index !== -1) {
        return users.splice(index, 1)[0];
    }
}

const getUser = (id: any) => {
    return users.find((user: user) => user.id === id);
}

const getUsersInRoom = (room: any) => {
    room = room.trim().toLocaleLowerCase();
    return users.filter((user: user) => user.room === room);
}

const getTotalUsersInRoom = (room: string) => {
    room = room.trim().toLocaleLowerCase();
    const allUsers = users.filter((user: user) => user.room === room);
    return allUsers.length;
}

const removeRoom = () => {
    return users;
}

const getUsersInRoomWise = () => {
    return users;
}

export { addUser, removeUser, getUser, getUsersInRoom, getTotalUsersInRoom, removeRoom, getUsersInRoomWise };