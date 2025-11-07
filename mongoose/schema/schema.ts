import { Schema, model, connect, Types, Model } from 'mongoose';
import { User } from '../types/types';
const userSchema = new Schema<User>({
    username: { type: String, required: true },
    room: { type: String, required:true }
  });