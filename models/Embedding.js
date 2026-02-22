import mongoose from "mongoose";

const schema = new mongoose.Schema({

 text: String,

 embedding: [Number]

});

export default mongoose.model("Embedding", schema);