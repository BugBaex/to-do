const express=require('express');
const redis=require('redis');
const app=express();

app.use(express.json());

const client=redis.createClient({
    url: 'redis://localhost:6379'
});

client.connect()
    .then(()=>console.log('Connected to Redis'))
    .catch(console.error);

    app.post("/add",async(req,res)=>{
        const {id,task}=req.body;
        await client.set(`task:${id}`,task);
        res.send(`Task added: ${task}`);
    });
app.get("/tasks", async (req, res) => {
  const keys = await client.keys("task:*");
  const tasks = [];

  for (let key of keys) {
    const value = await client.get(key);
    tasks.push({ id: key, task: value });  // ✅ Make sure to use 'value' here
  }

  res.json(tasks);
});
   app.delete("/delete/:id", async (req, res) => {
  const id = req.params.id;
  await client.del(`task:${id}`);
  res.send(`🗑️ Task ${id} deleted`);
});

    app.post("/done/:id",async (req,res) => {
        const id = req.params.id;
        const task = await client.get(`task:${id}`);
        if (task) {
            await client.set(`done:${id}`, task);
            await client.del(`task:${id}`);
            res.send(`Task with id ${id} marked as done`);
        } else {
            res.status(404).send(`Task with id ${id} not found`);
        }
        
    })

    app.listen(3000,()=>console.log('Server running on port 3000'));