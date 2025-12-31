class Task{
  constructor(id,title,desc,deadline,level,done=false){
    Object.assign(this,{id,title,desc,deadline,level,done});
  }
  toggle(){this.done=!this.done}
}

class App{
  constructor(){
    this.tasks=JSON.parse(localStorage.getItem("tasks")||"[]");
    this.limit=3;
    this.showAll=false;
    this.editId=null;
    this.init();
  }

  save(){
    localStorage.setItem("tasks",JSON.stringify(this.tasks));
  }

  toast(msg){
    toast.textContent=msg;
    toast.classList.add("show");
    setTimeout(()=>toast.classList.remove("show"),2200);
  }

  init(){
    taskForm.onsubmit=e=>{
      e.preventDefault();
      this.tasks.push(
        new Task(Date.now(),title.value,desc.value,deadline.value,level.value)
      );
      taskForm.reset();
      this.save();this.toast("Task added");this.render();
    };

    clearAll.onclick=()=>confirmModal.classList.remove("hidden");
    cancelClear.onclick=()=>confirmModal.classList.add("hidden");
    confirmClear.onclick=()=>{
      this.tasks=[];this.save();
      confirmModal.classList.add("hidden");
      this.toast("All tasks cleared");
      this.render();
    };

    showAll.onclick=()=>{
      this.showAll=!this.showAll;
      showAll.classList.toggle("active",this.showAll);
      showAll.textContent=this.showAll?"Show Less":"Show All";
      this.render();
    };

    search.oninput=()=>this.render();
    filter.onchange=()=>this.render();
    sort.onchange=()=>this.render();

    document.querySelectorAll("[data-theme]").forEach(b=>{
      b.onclick=()=>{
        document.body.className="theme-"+b.dataset.theme;
        localStorage.setItem("theme",b.dataset.theme);
        document.querySelectorAll(".themes button")
          .forEach(x=>x.classList.remove("active"));
        b.classList.add("active");
      };
    });

    const t=localStorage.getItem("theme")||"ios";
    document.body.className="theme-"+t;
    document.querySelector(`[data-theme="${t}"]`)?.classList.add("active");

    cancelEdit.onclick=()=>editModal.classList.add("hidden");
    saveEdit.onclick=()=>this.saveEdit();

    this.render();
  }

  filtered(){
    let d=[...this.tasks];
    if(filter.value==="done")d=d.filter(t=>t.done);
    if(filter.value==="pending")d=d.filter(t=>!t.done);
    if(sort.value==="new")d.sort((a,b)=>b.id-a.id);
    if(sort.value==="old")d.sort((a,b)=>a.id-b.id);
    if(sort.value==="deadline")
      d.sort((a,b)=>(a.deadline||"").localeCompare(b.deadline||""));
    if(search.value)
      d=d.filter(t=>t.title.toLowerCase().includes(search.value.toLowerCase()));
    return d;
  }

  render(){
    const data=this.filtered();
    taskList.innerHTML="";
    (this.showAll?data:data.slice(0,this.limit)).forEach(t=>{
      const li=document.createElement("li");
      li.className=`${t.level.toLowerCase()} ${t.done?"done":""}`;
      li.innerHTML=`
        <div>
          <b>${t.title}</b><br>
          <small>${t.deadline||""} • ${t.level}</small>
        </div>
        <div class="task-actions">
          <button class="check ${t.done?"checked":""}"
            onclick="app.toggle(${t.id})">✔</button>
          <button onclick="app.openEdit(${t.id})">✏️</button>
          <button onclick="app.remove(${t.id})">🗑</button>
        </div>`;
      taskList.appendChild(li);
    });

    showAll.style.display=data.length>this.limit?"block":"none";
    total.textContent=this.tasks.length;
    done.textContent=this.tasks.filter(t=>t.done).length;
    left.textContent=this.tasks.filter(t=>!t.done).length;
  }

  toggle(id){
    this.tasks.find(t=>t.id===id).toggle();
    this.save();this.toast("Task updated");this.render();
  }

  remove(id){
    this.tasks=this.tasks.filter(t=>t.id!==id);
    this.save();this.toast("Task deleted");this.render();
  }

  openEdit(id){
    const t=this.tasks.find(x=>x.id===id);
    this.editId=id;
    editTitle.value=t.title;
    editDesc.value=t.desc;
    editDeadline.value=t.deadline;
    editLevel.value=t.level;
    editModal.classList.remove("hidden");
  }

  saveEdit(){
    const t=this.tasks.find(x=>x.id===this.editId);
    t.title=editTitle.value;
    t.desc=editDesc.value;
    t.deadline=editDeadline.value;
    t.level=editLevel.value;
    this.save();this.toast("Task edited");
    editModal.classList.add("hidden");
    this.render();
  }
}

const app=new App();