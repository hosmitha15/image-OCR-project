import express from "express";
import multer from "multer";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./config/db.js";
import { parseImage } from "./services/imageParser.js";
import { chunkText } from "./services/chunkText.js";
import { createEmbedding } from "./services/embedding.js";
import { searchSimilar } from "./services/vectorSearch.js";

import Embedding from "./models/Embedding.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();


// Storage

const storage = multer.diskStorage({

 destination:(req,file,cb)=>{
  cb(null,"uploads/")
 },

 filename:(req,file,cb)=>{
  cb(null,Date.now()+"-"+file.originalname)
 }

});

const upload = multer({storage});


// Upload API

app.post("/upload-image", upload.single("file"), async(req,res)=>{

 try{

  const text = await parseImage(req.file.path);

  const chunks = chunkText(text);

  for(const chunk of chunks){

   const embedding = await createEmbedding(chunk);

   await Embedding.create({

    text:chunk,
    embedding:embedding

   });

  }

  res.json({

   message:"Image embeddings stored",
   chunksStored:chunks.length

  });

 }
 catch(error){

  res.status(500).json({
   error:error.message
  });

 }

});

app.post("/ask", async(req,res)=>{

 try{

  const { question } = req.body;

  if(!question){

   return res.json({
    message:"Question required"
   });

  }

  const results = await searchSimilar(question);

  let answer = results.map(r=>r.text).join("\n\n");

  res.json({

   question,
   answer

  });

 }
 catch(error){

  res.status(500).json({
   error:error.message
  });

 }

});

app.listen(5000,()=>{

 console.log("Server Running");

});