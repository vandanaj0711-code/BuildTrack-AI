const express=require("express"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const app=express(),PORT=process.env.PORT||3000,DIR=path.join(__dirname,"data"),FILE=path.join(DIR,"db.json");
app.use(express.json({limit:"1mb"})); app.use(express.static(path.join(__dirname,"public")));
if(!fs.existsSync(DIR))fs.mkdirSync(DIR,{recursive:true});
const hash=p=>crypto.scryptSync(p,"buildtrack-demo-salt",32).toString("hex");
const seed={
 users:[
  {id:1,name:"System Administrator",email:"admin@buildtrack.demo",passwordHash:hash("Admin@123"),role:"Admin"},
  {id:2,name:"Ravi Contractor",email:"contractor@buildtrack.demo",passwordHash:hash("Contractor@123"),role:"Contractor"},
  {id:3,name:"Meena Engineer",email:"engineer@buildtrack.demo",passwordHash:hash("Engineer@123"),role:"Site Engineer"},
  {id:4,name:"Store Keeper",email:"store@buildtrack.demo",passwordHash:hash("Store@123"),role:"Storekeeper"},
  {id:5,name:"Demo Client",email:"client@buildtrack.demo",passwordHash:hash("Client@123"),role:"Client"}
 ],
 projects:[
  {id:1,name:"Green Valley Residence",client:"Arun Kumar",site:"Whitefield, Bengaluru",manager:"Ravi Contractor",start:"2026-12-01",end:"2027-06-30",status:"Ongoing",progress:65,budget:1000000},
  {id:2,name:"Lakeview Office Block",client:"Lakeview Pvt Ltd",site:"Marathahalli, Bengaluru",manager:"Meena Engineer",start:"2026-11-15",end:"2027-04-30",status:"Ongoing",progress:35,budget:1800000}
 ],
 boq:[{id:1,projectId:1,item:"Cement",unit:"bag",quantity:100,rate:400},{id:2,projectId:1,item:"Steel",unit:"kg",quantity:500,rate:75},{id:3,projectId:1,item:"Sand",unit:"ton",quantity:15,rate:1800}],
 materials:[{id:1,name:"Cement",unit:"bag",stock:35,reorder:50},{id:2,name:"Steel",unit:"kg",stock:800,reorder:100},{id:3,name:"Sand",unit:"ton",stock:12,reorder:5}],
 materialRequests:[{id:1,projectId:1,materialId:1,quantity:20,requestedBy:"Ravi Contractor",status:"Pending",date:"2026-12-26"}],
 materialIssues:[],
 workers:[{id:1,name:"Suresh",role:"Mason",dailyRate:900,phone:"Demo contact"},{id:2,name:"Imran",role:"Helper",dailyRate:650,phone:"Demo contact"}],
 attendance:[{id:1,workerId:1,projectId:1,date:"2026-12-26",days:1},{id:2,workerId:2,projectId:1,date:"2026-12-26",days:1}],
 tasks:[{id:1,projectId:1,title:"Foundation work",owner:"Suresh",dependency:"",due:"2026-12-20",status:"Completed",progress:100},{id:2,projectId:1,title:"Ground floor columns",owner:"Ravi",dependency:"Foundation work",due:"2026-12-28",status:"In Progress",progress:60},{id:3,projectId:1,title:"Material inspection",owner:"Imran",dependency:"",due:"2026-12-24",status:"Pending",progress:0}],
 expenses:[{id:1,projectId:1,category:"Materials",description:"Initial cement purchase",amount:40000,date:"2026-12-10"},{id:2,projectId:1,category:"Labour",description:"Weekly labour payment",amount:25000,date:"2026-12-20"}],
 invoices:[{id:1,projectId:1,milestone:"Foundation completion",amount:120000,dueDate:"2027-01-10",status:"Pending",paidAmount:0}]
};
function read(){if(!fs.existsSync(FILE))fs.writeFileSync(FILE,JSON.stringify(seed,null,2));return JSON.parse(fs.readFileSync(FILE))}
function write(d){fs.writeFileSync(FILE,JSON.stringify(d,null,2))}
let db=read(),sessions=new Map();
const roles=["Admin","Contractor","Site Engineer","Storekeeper","Client"];
function auth(req,res,next){let token=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");let uid=sessions.get(token);let u=db.users.find(x=>x.id===uid);if(!u)return res.status(401).json({error:"Please log in again"});req.user=u;next()}
function allow(...r){return (req,res,next)=>r.includes(req.user.role)?next():res.status(403).json({error:"Your role does not have permission for this action"})}
app.post("/api/login",(req,res)=>{const {email,password}=req.body||{};let u=db.users.find(x=>x.email.toLowerCase()===String(email||"").toLowerCase());if(!u||hash(String(password||""))!==u.passwordHash)return res.status(401).json({error:"Incorrect email or password"});let token=crypto.randomBytes(32).toString("hex");sessions.set(token,u.id);res.json({token,user:{id:u.id,name:u.name,email:u.email,role:u.role}})});
app.post("/api/logout",auth,(req,res)=>{sessions.delete((req.headers.authorization||"").replace(/^Bearer\s+/i,""));res.json({ok:true})});
app.get("/api/me",auth,(req,res)=>res.json({id:req.user.id,name:req.user.name,email:req.user.email,role:req.user.role}));
app.get("/api/data",auth,(req,res)=>{let d=read();if(req.user.role==="Client"){d.users=[];d.workers=[];d.attendance=[];d.materials=[];d.materialRequests=[];d.materialIssues=[];d.expenses=[];d.boq=[]}res.json(d)});
const writeRoles={projects:["Admin","Contractor"],boq:["Admin","Contractor"],materials:["Admin","Contractor","Storekeeper"],materialRequests:["Admin","Contractor","Site Engineer","Storekeeper"],materialIssues:["Admin","Contractor","Storekeeper"],workers:["Admin","Contractor"],attendance:["Admin","Contractor","Site Engineer"],tasks:["Admin","Contractor","Site Engineer"],expenses:["Admin","Contractor"],invoices:["Admin","Contractor"]};
for(const [k,rs] of Object.entries(writeRoles)){
 app.post("/api/"+k,auth,allow(...rs),(req,res)=>{let d=read(),obj={...req.body,id:Date.now()};if(k==="materialIssues"){let m=d.materials.find(x=>x.id==obj.materialId);if(!m)return res.status(400).json({error:"Material not found"});if(Number(obj.quantity)<=0||m.stock<Number(obj.quantity))return res.status(400).json({error:"Insufficient stock or invalid quantity"});m.stock-=Number(obj.quantity);obj.date=obj.date||new Date().toISOString().slice(0,10)}if(k==="materialRequests")obj.status="Pending";if(k==="invoices")obj.paidAmount=0;d[k].push(obj);write(d);res.status(201).json(obj)});
 app.put("/api/"+k+"/:id",auth,allow(...rs),(req,res)=>{let d=read(),i=d[k].findIndex(x=>x.id==req.params.id);if(i<0)return res.status(404).json({error:"Record not found"});let obj={...d[k][i],...req.body,id:d[k][i].id};if(k==="materials"&&Number(obj.stock)<0)return res.status(400).json({error:"Stock cannot be negative"});if(k==="materialRequests"&&obj.status==="Issued"){let m=d.materials.find(x=>x.id==obj.materialId);if(!m||m.stock<Number(obj.quantity))return res.status(400).json({error:"Insufficient material stock"});m.stock-=Number(obj.quantity);d.materialIssues.push({id:Date.now(),projectId:obj.projectId,materialId:obj.materialId,quantity:obj.quantity,date:new Date().toISOString().slice(0,10),issuedBy:req.user.name});}if(k==="invoices"&&Number(obj.paidAmount)>=Number(obj.amount))obj.status="Paid";else if(k==="invoices"&&Number(obj.paidAmount)>0)obj.status="Partially Paid";d[k][i]=obj;write(d);res.json(obj)});
 app.delete("/api/"+k+"/:id",auth,allow(...rs),(req,res)=>{let d=read();d[k]=d[k].filter(x=>x.id!=req.params.id);write(d);res.json({ok:true})});
}
app.get("/api/health",(req,res)=>res.json({ok:true}));
app.listen(PORT,()=>console.log(`BuildTrack AI running at http://localhost:${PORT}`));