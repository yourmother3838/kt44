

import mongoose from "mongoose"

const episodeSchema = new mongoose.Schema(
  {
    title: {
        type: String,
        required: true,
        trim: true,
      },
      description: {
        type: String,
        required: true,
      },
      images: {
        type: Array,
        required: true,
      },
      audioUrl: {
        type: String,
        required: true,
      },
      duration:{
        type: Number,
        required: true,
      },
      userId:{
        type: mongoose.Schema.Types.ObjectId,
        required: true
      }
  }
)

export default mongoose.model("Episode", episodeSchema);