const socket = io("http://localhost:3000");

const loginBtn = document.getElementById("login-btn");
const emailInput = document.getElementById("InputEmail");
const passwordInput = document.getElementById("InputPassword");

let currentRoomId = null;
let receiverId = null;

const loginUser = async (email, password) => {
  console.log(email, password);
  const res = await fetch("http://localhost:3000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await res.json();
  console.log(data);

  if (data.token) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("myId", data.userId);
    document.getElementById("login-form").classList.add("d-none");
  }
  getAllUsers();
};

const getAllUsers = async () => {
  const res = await fetch("http://localhost:3000/users", {
    headers: {
      token: localStorage.getItem("token"),
    },
  });
  const data = await res.json();
  console.log(data);
  document.getElementById("users-row").innerHTML = "";
  data.users.forEach((user) => {
    document.getElementById("users-row").insertAdjacentHTML(
      "beforeend",
      `<div class="col-4 " >
          <div class="card user-card" style="width: 18rem"  data-user-id=${user._id}>
            <div class="card-body">
              <h5 class="card-title">${user.name}</h5>
              <h6 class="card-subtitle mb-2 text-muted">Card subtitle</h6>
              
              <a href="#" class="card-link">Card link</a>
              <a href="#" class="card-link">Another link</a>
            </div>
          </div>
        </div>`,
    );
  });
};

const sendMessage = async (content, receiverId, roomId) => {
  const res = await fetch("http://localhost:3000/messages/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      token: localStorage.getItem("token"),
    },
    body: JSON.stringify({
      content,
      receiverId,
      roomId,
    }),
  });
  const data = await res.json();
  console.log(data);
};

const getMessageByRoomId = async (roomId) => {
  const res = await fetch(`http://localhost:3000/messages/${roomId}`, {
    headers: { token: localStorage.getItem("token") },
  });
  const data = await res.json();
  return data;
};

if (localStorage.getItem("token")) {
  document.getElementById("login-form").classList.add("d-none");
  getAllUsers();
}

// event listener for any user card
document.getElementById("users-row").addEventListener("click", async (e) => {
  const clickedCard = e.target.closest(".card");

  if (!clickedCard) return;

  if (clickedCard.classList.contains("active")) return;

  console.log(clickedCard);

  receiverId = clickedCard.dataset.userId;
  const newRoomId = [localStorage.getItem("myId"), receiverId].sort().join("_");

  if (currentRoomId != newRoomId) socket.emit("leaveRoom", currentRoomId);

  currentRoomId = newRoomId;

  const data = await getMessageByRoomId(currentRoomId);
  document.getElementById("row-message").innerHTML = ``;

  const myId = localStorage.getItem("myId");
  data.messages.forEach((msg) => {
    const isMe = msg.senderId === myId;
    const alignmentClass = isMe ? "ms-auto bg-primary text-white" : "bg-info";
    document.getElementById("row-message").innerHTML += `
    <div class='col-12'>
      <p class="${alignmentClass} col-3 p-2 rounded m-2">${msg.content}</p>
    </div>`;
  });

  socket.emit("joinRoom", currentRoomId);

  document.querySelectorAll(".user-card").forEach((card) => {
    card.classList.remove("active");
  });

  clickedCard.classList.add("active");
  document.getElementById("message-form").classList.remove("d-none");
});

// event listener send message
document.getElementById("send-btn").addEventListener("click", (e) => {
  e.preventDefault();

  const messageInput = document.getElementById("input-message");
  const message = messageInput.value;
  socket.emit("sendMessage", {
    roomId: currentRoomId,
    message,
    senderId: localStorage.getItem("myId"),
  });

  sendMessage(message, receiverId, currentRoomId);

  messageInput.value = "";
});

socket.on("receiveMessage", (data) => {
  if (data.roomId != currentRoomId) return;

  const myId = localStorage.getItem("myId");
  const isMe = data.senderId === myId;
  const alignmentClass = isMe ? "ms-auto bg-primary text-white" : "bg-info";

  document.getElementById("row-message").innerHTML += `
  <div class='col-12'>
    <p class="${alignmentClass} col-3 p-2 rounded m-2">${data.message}</p>
  </div>
  `;
});

document.getElementById("input-message").addEventListener("input", () => {
  socket.emit("typingIndicator", { roomId: currentRoomId });
});

socket.on("isTyping", (data) => {
  document.getElementById("typing").classList.remove("d-none");
});

document.getElementById("input-message").addEventListener("keyup", () => {
  socket.emit("notTyping", { roomId: currentRoomId });
});

socket.on("isNotTyping", () => {
  setTimeout(() => {
    document.getElementById("typing").classList.add("d-none");
  }, 2000);
});

loginBtn.addEventListener("click", (e) => {
  e.preventDefault();
  console.log(emailInput.value);
  console.log(passwordInput.value);
  loginUser(emailInput.value, passwordInput.value);
});
