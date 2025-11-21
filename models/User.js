import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true },
    passwordHash: { type: String },
    authProvider: { type: String, default: "local" },
    role: {
      type: String,
      enum: ["admin", "vendor", "manufacturer", "inspector", "rms", "viewer"],
      required: true,
    },
    zoneId: { type: mongoose.Schema.Types.ObjectId, ref: "Zone" },
    divisionId: { type: mongoose.Schema.Types.ObjectId, ref: "Division" },
    stationId: { type: mongoose.Schema.Types.ObjectId, ref: "Station" },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor" },
    manufacturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manufacturer",
    },
    permissions: [{ type: String }],
    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
    },
    lastLogin: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    profilePicUrl: { type: String },
    designation: { type: String },
    department: { type: String },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },
    deviceId: { type: String },
  },
  { timestamps: true }
);

// Add helper method to userSchema if desired (e.g., hasPermission)
userSchema.methods.hasPermission = function (perm) {
  if (!this.permissions) return false;
  return this.permissions.includes(perm) || this.role === "super_admin";
};

export default mongoose.model("User", userSchema);
