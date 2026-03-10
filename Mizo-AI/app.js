const API_KEY="GEMINI_KEY"

async function embed(text){

let res=await fetch(
"https://generativelanguage.googleapis.com/v1beta/models/embedding-001:embedContent?key="+API_KEY,
{
method:"POST",
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
content:{parts:[{text:text}]}
})
})

let data=await res.json()

return data.embedding.values

}

async function searchMemory(vector){

let {data}=await supabase.rpc("match_memory",{
query_embedding:vector,
match_threshold:0.8,
match_count:3
})

return data

}

async function askAI(prompt){

let res=await fetch(
"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key="+API_KEY,
{
method:"POST",
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
contents:[{parts:[{text:prompt}]}]
})
})

let data=await res.json()

return data.candidates[0].content.parts[0].text

}

async function send(){

let msg=document.getElementById("msg").value

document.getElementById("chat").innerHTML+=
"<p><b>You:</b>"+msg+"</p>"

let vector=await embed(msg)

let memory=await searchMemory(vector)

let context=""

if(memory && memory.length>0){

context=memory.map(m=>m.answer).join("\n")

}

let prompt=
"Mizo tawng chauh hmang rawh.\n"+
"Knowledge:\n"+context+"\n"+
"User:"+msg

let reply=await askAI(prompt)

document.getElementById("chat").innerHTML+=
"<p><b>ZoAI:</b>"+reply+"</p>"

await supabase.from("memory").insert({
question:msg,
answer:reply,
embedding:vector
})

  }
