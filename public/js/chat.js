// import querystring from "querystring";
const socket = io();

const $messageForm = document.querySelector('#message-form');
const $messageFormInput = $messageForm.querySelector("input[name='message']")
const msg = document.getElementById('msg')
const $messageFormButton = $messageForm.querySelector("#sendMsgBtn");
const $userSuggestions = document.querySelector('#userSuggestions');
const $sendLocationButton = document.querySelector("#send-location");
const $messages = document.querySelector('#messages');
const $currentRoomsUsers = document.querySelector('#currentRoomsUsers');
const $otherRoomsNUsers = document.querySelector('#otherRoomsNUsers');

// Templates
const messageTemplate = document.querySelector('#message-template').innerHTML;
const locationMessageTemplate = document.querySelector('#location-message-template').innerHTML;
const currentRoomsUsersTemplate = document.querySelector('#currentRoomsUsers-template').innerHTML;
// const otherRoomsNUsersTemplate = document.querySelector('#otherRoomsNUsers-template').innerHTML;

const urlParams = new URLSearchParams(location.search);

const username = urlParams.get('username');
const room = urlParams.get('room').toLocaleLowerCase();

socket.emit('join', {username, room}, (error)=>{
    if(error){
        alert(error);
        location.href='/';
    }
});

socket.on('announcement',(message)=>{
    const html = Mustache.render(messageTemplate, {
        username: message.username,
        message: message.text,
        createdAt: moment(message.createdAt).format('h:mm a')
    });
    $messages.insertAdjacentHTML('beforeend', html);
});

socket.on('userMessages',(message)=>{
    const html = Mustache.render(messageTemplate, {
        username: message.username,
        message: message.text,
        createdAt: moment(message.createdAt).format('h:mm a')
    });
    $messages.insertAdjacentHTML('beforeend', html);
});

socket.on('locationMessage', (message) =>{
    const html = Mustache.render(locationMessageTemplate, {
        username: message.username,
        url: message.text,
        createdAt: moment(message.createdAt).format('h:mm a')
    });
    $messages.insertAdjacentHTML('beforeend', html);
});


socket.on('roomUsers', ({room, users, totalUsers})=>{
    const html = Mustache.render(currentRoomsUsersTemplate, {
       room,
       users,
       totalUsers
    });
    $currentRoomsUsers.innerHTML = html;

    msg.addEventListener('input', function(){
        const usersSg = [];
        for(var i of users){
            usersSg.push('@'+i.username);
        }

        var x = msg.value;
        const filteredUser = usersSg.filter((user) => user.startsWith(x));
        if(x==''){
            $userSuggestions.innerHTML='';
        }else{
            $userSuggestions.innerHTML='';
            filteredUser.forEach(ele => {
                let user = document.createElement('li');
                // user.setAttribute("onclick","chooseUser()");
                user.innerHTML=ele.split('@')[1];
                $userSuggestions.appendChild(user);
            });
        }

    });

    $userSuggestions.addEventListener("click", function(event){
        var liText = event.target;
        msg.value = liText.innerText + ': ';
    });
    
});




socket.on('otherRoomsNUsers', (users)=>{
    const rooms = users.map((ele)=>{
        return ele.room;
    });
    
    const uniquerooms = rooms.filter((value, index, self)=>{
        return self.indexOf(value)===index;
    });

    console.log("uniquerooms:",  uniquerooms);
    
    
    if(uniquerooms.length<=1){
        $otherRoomsNUsers.textContent='No rooms!';
    }else{
        $otherRoomsNUsers.innerHTML='';
    
        uniquerooms.forEach(element => {

            console.log("element", element);
            
     
            if(room!==element){

                let details=document.createElement('details');
                details.setAttribute("class", "roomName");
                let summary=document.createElement('summary');
                summary.innerHTML=element;
                details.appendChild(summary);

                let innerUL=document.createElement('ul');
                innerUL.setAttribute("class", "users");
                users.forEach(user=>{
                    if(user.room===element){
                        var innerLI=document.createElement('li');
                        innerLI.innerHTML=user.username;
                        innerUL.appendChild(innerLI);
                    }
                });

                details.appendChild(innerUL);
                $otherRoomsNUsers.appendChild(details);

            }

        });
    }

});


$messageForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    
    $messageFormButton.setAttribute('disabled', 'disabled');

    // const message = document.querySelector('input.message').value;
    //alt:- by tag name:
    const message = e.target.elements.message.value;

    socket.emit('sendMessage', message, (errMsg) =>{
        $messageFormButton.removeAttribute('disabled');
        $messageFormInput.value='';
        $messageFormInput.focus();
        if(errMsg){
            console.log("errMsg: ", errMsg);
        }else{
            console.log('Message delivered!:', message);
        }
    });
});

$sendLocationButton.addEventListener('click', ()=>{
    if(!navigator.geolocation){
        return alert('Geolocation is not supported by your browser!');
    }

    $sendLocationButton.setAttribute('disabled', 'disabled');

    navigator.geolocation.getCurrentPosition((position)=>{
        socket.emit('sendLocation', {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
        }, ()=>{
            $sendLocationButton.removeAttribute('disabled');
            console.log('Location shared!');
        });
    });
});