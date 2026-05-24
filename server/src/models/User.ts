import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 8,
    select: false
  },
  name: {
    type: String,
    required: [true, 'Please provide a name']
  },
  savedVacancies: [{
    type: String // HH vacancy ID
  }],
  searchInterests: [{
    type: String
  }],
  resume: {
    position: String,
    skills: [String],
    experience: String,
    area: String,
    salary: Number
  },
  hhAccessToken: {
    type: String,
    select: false
  },
  hhRefreshToken: {
    type: String,
    select: false
  },
  hhTokenExpiresAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password as string, salt);
});

// Match password
userSchema.methods.matchPassword = async function (enteredPassword: string) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
