import Embedding from "../models/Embedding.js";
import { createEmbedding } from "./embedding.js";

export const searchSimilar = async (question) => {

 const queryEmbedding = await createEmbedding(question);

 const documents = await Embedding.find();

 let results = [];

 for(const doc of documents){

   let similarity = cosineSimilarity(
     queryEmbedding,
     doc.embedding
   );

   results.push({
     text: doc.text,
     score: similarity
   });

 }

 results.sort((a,b)=> b.score-a.score);

 return results.slice(0,3);

};



function cosineSimilarity(a,b){

 let dot=0;
 let normA=0;
 let normB=0;

 for(let i=0;i<a.length;i++){

  dot += a[i]*b[i];
  normA += a[i]*a[i];
  normB += b[i]*b[i];

 }

 return dot/(Math.sqrt(normA)*Math.sqrt(normB));

}