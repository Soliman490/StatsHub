const mongoose = require('mongoose');

const refereeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    nationalityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Referee', refereeSchema);