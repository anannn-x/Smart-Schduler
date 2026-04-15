let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = localStorage.getItem("currentUser");

let tasks = currentUser 
    ? JSON.parse(localStorage.getItem("tasks_"+currentUser)) || []
    : [];

let audio = new Audio("notif.mp3");
audio.preload = "auto";

document.addEventListener("click", () => {
    audio.play().then(()=>{
        audio.pause();
        audio.currentTime = 0;
    }).catch(()=>{});
}, { once: true });

function notify(msg){
    if(!navigator.onLine) return;

    audio.currentTime = 0;
    audio.play().catch(()=>{});

    if(navigator.vibrate){
        navigator.vibrate([300,150,300]);
    }

    if("Notification" in window && Notification.permission === "granted"){
        new Notification("Smart Scheduler", { body: msg });
    }
}

if("Notification" in window){
    Notification.requestPermission();
}

setInterval(()=>{
    let now = new Date();

    tasks.forEach(t=>{
        let waktu = new Date(t.date + "T" + t.time);
        let selisih = (waktu - now) / 60000;

        if(selisih > 0 && selisih <= 15 && !t.done && !t.notified){
            notify("⏰ " + t.title);
            t.notified = true;
            save();
        }
    });

}, 30000);

function show(id){
    document.querySelectorAll(".container").forEach(c=>{
        c.classList.remove("active");
        setTimeout(()=>c.classList.add("hidden"),200);
    });

    setTimeout(()=>{
        let page = document.getElementById(id);
        page.classList.remove("hidden");
        setTimeout(()=>page.classList.add("active"),10);
    },200);
}

function save(){
    localStorage.setItem("users", JSON.stringify(users));
    if(currentUser){
        localStorage.setItem("tasks_"+currentUser, JSON.stringify(tasks));
    }
}

function login(){
    let u = username.value.trim();
    let p = password.value.trim();

    let user = users.find(x=>x.username === u && x.password === p);

    if(user){
        alert("Login berhasil!");
        localStorage.setItem("currentUser", u);
        location.reload();
    } else {
        alert("Username atau password salah!");
    }
}

function register(){
    let u = username.value.trim();
    let p = password.value.trim();

    if(!u || !p) return alert("Isi data");

    let exist = users.find(x=>x.username === u);
    if(exist) return alert("Username sudah ada!");

    users.push({username:u,password:p});
    save();
    alert("Berhasil daftar!");
}

function logout(){
    localStorage.removeItem("currentUser");
    location.reload();
}

function showProfile(){
    if(currentUser){
        document.getElementById("profileBar").classList.remove("hidden");
        document.getElementById("profileName").innerText = currentUser;
    }
}

function addTask(){
    if(!title.value || !date.value || !time.value) return alert("Isi data");

    tasks.push({
        title:title.value,
        date:date.value,
        time:time.value,
        desc:desc.value,
        done:false,
        notified:false
    });

    save();
    render();
    show("listPage");

    title.value=""; date.value=""; time.value=""; desc.value="";
}

function toggle(i){
    tasks[i].done = !tasks[i].done;
    save(); render();
}

function removeTask(i){
    if(confirm("Hapus kegiatan ini?")){
        tasks.splice(i,1);
        save(); render();
    }
}

function resetProgress(){
    if(confirm("Reset semua progress?")){
        tasks.forEach(t=>{
            t.done=false;
            t.notified=false;
        });
        save(); render();
    }
}

function render(){
    let list = document.getElementById("list");
    list.innerHTML = "";

    if(summary) summary.innerText = `Total ${tasks.length} kegiatan`;

    if(tasks.length===0){
        list.innerHTML = "<div class='card center'>Anda tidak punya schedule</div>";
    }

    let done=0;

    tasks.forEach((t,i)=>{
        if(t.done) done++;

        list.innerHTML += `
        <div class="task ${t.done?"done":""}">
            <h3>${t.title}</h3>
            <small>${t.date} ${t.time}</small>
            <p>${t.desc}</p>
            <button onclick="toggle(${i})">✔ Selesai</button>
            <button class="btn-danger" onclick="removeTask(${i})">✖ Hapus</button>
        </div>`;
    });

    let percent = tasks.length ? (done/tasks.length)*100 : 0;
    if(bar) bar.style.width = percent+"%";
    if(stat) stat.innerText = `${done}/${tasks.length} selesai`;
}

if(currentUser){
    loginPage.classList.add("hidden");
    dashboardPage.classList.remove("hidden");
    setTimeout(()=>dashboardPage.classList.add("active"),10);

    showProfile(); 
    render();
}