const initialEmployees = [
  {id:1,name:"Aarav Mehta",email:"aarav.mehta@example.com",department:"Engineering",role:"Frontend Developer",joiningDate:"2024-02-12",status:"Active",salary:52000},
  {id:2,name:"Priya Verma",email:"priya.verma@example.com",department:"Design",role:"UI/UX Designer",joiningDate:"2023-08-21",status:"Active",salary:46000},
  {id:3,name:"Rohan Singh",email:"rohan.singh@example.com",department:"Marketing",role:"Marketing Executive",joiningDate:"2024-05-06",status:"On Leave",salary:38000},
  {id:4,name:"Sneha Kapoor",email:"sneha.kapoor@example.com",department:"Human Resources",role:"HR Specialist",joiningDate:"2022-11-14",status:"Active",salary:43000},
  {id:5,name:"Kabir Khan",email:"kabir.khan@example.com",department:"Finance",role:"Accountant",joiningDate:"2023-03-09",status:"Active",salary:49000},
  {id:6,name:"Meera Joshi",email:"meera.joshi@example.com",department:"Engineering",role:"QA Engineer",joiningDate:"2024-01-18",status:"Active",salary:50000}
];
let employees = JSON.parse(localStorage.getItem("employhubEmployees") || "null") || initialEmployees;
let nextId = Math.max(0, ...employees.map(e => e.id)) + 1;
const $ = id => document.getElementById(id);
const money = value => "₹" + Number(value || 0).toLocaleString("en-IN");
const initials = name => name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
function save(){localStorage.setItem("employhubEmployees",JSON.stringify(employees));}
function render(){
  $("totalEmployees").textContent=employees.length;
  $("activeEmployees").textContent=employees.filter(e=>e.status==="Active").length;
  const departments=[...new Set(employees.map(e=>e.department))].sort();
  $("totalDepartments").textContent=departments.length;
  const avg=employees.length?employees.reduce((sum,e)=>sum+Number(e.salary),0)/employees.length:0;
  $("averageSalary").textContent=money(Math.round(avg));
  $("departmentSummary").innerHTML=departments.length?departments.map(dept=>{
    const count=employees.filter(e=>e.department===dept).length, pct=employees.length?count/employees.length*100:0;
    return `<div class="dept-item"><div class="dept-line"><span>${escapeHTML(dept)}</span><span>${count} ${count===1?"employee":"employees"}</span></div><div class="progress"><span style="width:${pct}%"></span></div></div>`;
  }).join(""):'<p class="empty-state">No department data yet.</p>';
  const current=$("departmentFilter").value;
  $("departmentFilter").innerHTML='<option value="all">All Departments</option>'+departments.map(d=>`<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join("");
  $("departmentFilter").value=departments.includes(current)?current:"all";
  const search=$("searchInput").value.trim().toLowerCase(), dept=$("departmentFilter").value, status=$("statusFilter").value;
  const filtered=employees.filter(e=>(dept==="all"||e.department===dept)&&(status==="all"||e.status===status)&&[e.name,e.email,e.role,e.department].some(v=>v.toLowerCase().includes(search)));
  $("employeeTableBody").innerHTML=filtered.map(e=>`<tr>
    <td><div class="employee-cell"><span class="person-avatar">${escapeHTML(initials(e.name))}</span><div><strong>${escapeHTML(e.name)}</strong><small>${escapeHTML(e.email)}</small></div></div></td>
    <td>${escapeHTML(e.department)}</td><td>${escapeHTML(e.role)}</td><td>${formatDate(e.joiningDate)}</td>
    <td><span class="status ${e.status==="Active"?"active":"leave"}">${escapeHTML(e.status)}</span></td><td>${money(e.salary)}</td>
    <td><button class="action-btn" title="Edit employee" aria-label="Edit ${escapeHTML(e.name)}" data-edit="${e.id}">✎</button><button class="action-btn" title="Delete employee" aria-label="Delete ${escapeHTML(e.name)}" data-delete="${e.id}">⌫</button></td>
  </tr>`).join("");
  $("emptyState").hidden=filtered.length!==0;
  $("tableCount").textContent=`Showing ${filtered.length} of ${employees.length} employees`;
}
function formatDate(value){if(!value)return "—";return new Date(value+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});}
function showToast(message){const toast=$("toast");toast.textContent=message;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2400);}
function openModal(employee=null){
  $("employeeForm").reset();$("employeeId").value=employee?employee.id:"";
  $("modalTitle").textContent=employee?"Edit Employee":"Add Employee";
  $("saveBtn").textContent=employee?"Update Employee":"Save Employee";
  if(employee){$("name").value=employee.name;$("email").value=employee.email;$("department").value=employee.department;$("role").value=employee.role;$("joiningDate").value=employee.joiningDate;$("salary").value=employee.salary;$("status").value=employee.status;}
  $("employeeModal").hidden=false;$("name").focus();
}
function closeModal(){$("employeeModal").hidden=true;}
$("todayDate").textContent=new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
$("addEmployeeBtn").addEventListener("click",()=>openModal());
$("closeModalBtn").addEventListener("click",closeModal);
$("cancelBtn").addEventListener("click",closeModal);
$("employeeModal").addEventListener("click",event=>{if(event.target===$("employeeModal"))closeModal();});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("employeeModal").hidden)closeModal();});
$("employeeForm").addEventListener("submit",event=>{
  event.preventDefault();
  const id=Number($("employeeId").value);
  const record={id:id||nextId++,name:$("name").value.trim(),email:$("email").value.trim(),department:$("department").value,role:$("role").value.trim(),joiningDate:$("joiningDate").value,status:$("status").value,salary:Number($("salary").value)};
  const duplicate=employees.some(e=>e.email.toLowerCase()===record.email.toLowerCase()&&e.id!==id);
  if(duplicate){showToast("An employee with this email already exists.");return;}
  if(id){employees=employees.map(e=>e.id===id?record:e);showToast("Employee details updated.");}
  else{employees.push(record);showToast("Employee added successfully.");}
  save();render();closeModal();
});
$("employeeTableBody").addEventListener("click",event=>{
  const edit=event.target.closest("[data-edit]"), del=event.target.closest("[data-delete]");
  if(edit){const employee=employees.find(e=>e.id===Number(edit.dataset.edit));if(employee)openModal(employee);}
  if(del){const id=Number(del.dataset.delete),employee=employees.find(e=>e.id===id);if(employee&&confirm(`Delete ${employee.name} from the employee list?`)){employees=employees.filter(e=>e.id!==id);save();render();showToast("Employee deleted.");}}
});
["searchInput","departmentFilter","statusFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
$("exportBtn").addEventListener("click",()=>{
  if(!employees.length){showToast("There are no employees to export.");return;}
  const columns=["Name","Email","Department","Role","Joining Date","Status","Monthly Salary"];
  const rows=employees.map(e=>[e.name,e.email,e.department,e.role,e.joiningDate,e.status,e.salary]);
  const csv=[columns,...rows].map(row=>row.map(value=>`"${String(value).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download="employee-data.csv";document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);showToast("CSV file exported.");
});
render();
